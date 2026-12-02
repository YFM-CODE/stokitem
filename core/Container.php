<?php
/**
 * Core Service Container (IoC Container dengan Auto-Wiring ReflectionClass)
 * core/Container.php
 */

class Container {
    private static array $bindings = [];
    private static array $instances = [];

    /**
     * Ikat (bind) sebuah Interface ke class implementasi (Repository)
     */
    public static function bind(string $abstract, string $concrete): void {
        self::$bindings[$abstract] = $concrete;
    }

    /**
     * Resolve class atau Interface beserta seluruh dependency di __construct() secara rekursif
     */
    public static function resolve(string $abstract): object {
        if (isset(self::$instances[$abstract])) {
            return self::$instances[$abstract];
        }

        $concrete = self::$bindings[$abstract] ?? $abstract;

        if (!class_exists($concrete)) {
            throw new RuntimeException("Container Error: Class [{$concrete}] untuk [{$abstract}] tidak ditemukan.");
        }

        $reflector = new ReflectionClass($concrete);

        if (!$reflector->isInstantiable()) {
            throw new RuntimeException("Container Error: [{$concrete}] tidak dapat diinstansiasi.");
        }

        $constructor = $reflector->getConstructor();

        if ($constructor === null) {
            $instance = new $concrete();
        } else {
            $dependencies = [];
            foreach ($constructor->getParameters() as $param) {
                $type = $param->getType();
                if ($type instanceof ReflectionNamedType && !$type->isBuiltin()) {
                    $dependencies[] = self::resolve($type->getName());
                } elseif ($param->isDefaultValueAvailable()) {
                    $dependencies[] = $param->getDefaultValue();
                } else {
                    throw new RuntimeException(
                        "Container Error: Tidak dapat me-resolve parameter [\${$param->getName()}] pada [{$concrete}]."
                    );
                }
            }
            $instance = $reflector->newInstanceArgs($dependencies);
        }

        if (isset(self::$bindings[$abstract])) {
            self::$instances[$abstract] = $instance;
        }

        return $instance;
    }
}
