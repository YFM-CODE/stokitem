<?php
/**
 * Application Service Provider (Tempat Binding ContohInterface -> ContohRepository)
 * app/Providers/AppServiceProvider.php
 */

class AppServiceProvider {
    /**
     * Daftarkan seluruh binding Interface ke Repository aplikasi
     */
    public static function register(): void {
        Container::bind(UserInterface::class, UserRepository::class);
        Container::bind(KategoriInterface::class, KategoriRepository::class);
        Container::bind(SatuanInterface::class, SatuanRepository::class);
        Container::bind(BarangInterface::class, BarangRepository::class);
        Container::bind(MutasiInterface::class, MutasiRepository::class);
    }
}
