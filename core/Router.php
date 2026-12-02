<?php
/**
 * Core Router Engine (Static Route Matching + ThrottleMiddleware + RoleMiddleware + Auto-Wiring Container)
 * core/Router.php
 */

class Router {
    private static array $routes = [];

    public static function get(string $url, string $controllerMethod, array $roles = []): void {
        self::$routes['GET'][$url] = [
            'handler' => $controllerMethod,
            'roles'   => $roles
        ];
    }

    public static function post(string $url, string $controllerMethod, array $roles = []): void {
        self::$routes['POST'][$url] = [
            'handler' => $controllerMethod,
            'roles'   => $roles
        ];
    }

    public static function run(): void {
        $rawUrl = $_GET['url'] ?? parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $cleanPath = preg_replace('#^/(public/)?index\.php#', '', (string) $rawUrl);
        $requestUri = '/' . trim((string) $cleanPath, '/');
        $requestMethod = $_SERVER['REQUEST_METHOD'];

        if (isset(self::$routes[$requestMethod][$requestUri])) {
            $route = self::$routes[$requestMethod][$requestUri];
            $handler = is_array($route) ? $route['handler'] : $route;
            $roles = is_array($route) ? ($route['roles'] ?? []) : [];

            // 1. Proteksi RateLimiter global untuk seluruh endpoint API (maks 60 request / menit per IP)
            if (str_starts_with($requestUri, '/api/')) {
                ThrottleMiddleware::handle(60, 60, 'api');
            }

            // 2. Proteksi RoleMiddleware & AuthMiddleware
            if (!empty($roles)) {
                RoleMiddleware::handle($roles);
            }

            list($controllerClass, $method) = explode('@', $handler);

            if (class_exists($controllerClass)) {
                // 3. Otomatis resolve Controller beserta seluruh dependency __construct via Container
                $controllerObject = Container::resolve($controllerClass);

                if (method_exists($controllerObject, $method)) {
                    // 4. Otomatis injeksikan Request / FormRequest ke parameter method Controller
                    $refMethod = new ReflectionMethod($controllerObject, $method);
                    $args = [];
                    foreach ($refMethod->getParameters() as $param) {
                        $type = $param->getType();
                        if ($type instanceof ReflectionNamedType && !$type->isBuiltin()) {
                            $typeName = $type->getName();
                            if (class_exists($typeName) || interface_exists($typeName)) {
                                $args[] = Container::resolve($typeName);
                                continue;
                            }
                        }
                        $args[] = Container::resolve(Request::class);
                    }

                    $controllerObject->$method(...$args);
                    return;
                }
                die("Error: Method [{$method}] tidak ditemukan di kelas {$controllerClass}.");
            }
            die("Error: Kelas Controller [{$controllerClass}] tidak ditemukan.");
        }

        http_response_code(404);
        echo "404 - Halaman tidak ditemukan.";
    }
}
