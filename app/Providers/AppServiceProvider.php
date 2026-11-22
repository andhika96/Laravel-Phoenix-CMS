<?php

namespace App\Providers;

use App\Models\Awesome_Admin\PassportClient;
use App\Services\CmsStorage\MediaAdapter;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ServiceProvider;
use Laravel\Passport\Passport;
use League\Flysystem\Filesystem;

class AppServiceProvider extends ServiceProvider
{
	/**
	 * Register any application services.
	 */
	public function register(): void
	{
		$this->app->scoped(StorageProfiles::class);
	}

	/**
	 * Bootstrap any application services.
	 */
	public function boot(): void
	{
		Storage::extend('cms-media', static function ($app, array $config): FilesystemAdapter {
			$adapter = new MediaAdapter();

			return new FilesystemAdapter(new Filesystem($adapter), $adapter, [...$config, 'throw' => true]);
		});
		if (config('filesystems.disks.public.driver') === 'local') {
			config(['filesystems.disks.public.driver' => 'cms-media']);
		}

		Passport::$clientUuids = (bool) config('passport.client_uuids', true);
		Passport::useClientModel(PassportClient::class);

		Event::listen(function (\SocialiteProviders\Manager\SocialiteWasCalled $event) 
		{
			$event->extendSocialite('azure', \SocialiteProviders\Azure\Provider::class);
		});

		// Tambahkan Gate ini
		// Gate::define('admin', function($user) 
		// {
			// Silakan sesuaikan dengan kolom di database Account Anda
			// Contoh: return $user->is_admin == true;
			
		// 	return true; // <- Gunakan return true sementara untuk memastikan ini penyebabnya
		// });

		// Paksa semua link asset() menjadi https
		// if ($this->app->environment('local') || 
		// 	$this->app->environment('staging') || 
		// 	$this->app->environment('production')) 
		// {
		// 	URL::forceScheme('https');
		// }
	}
}
