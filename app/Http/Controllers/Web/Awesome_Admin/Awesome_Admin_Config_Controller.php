<?php

namespace App\Http\Controllers\Web\Awesome_Admin;

use App\Helper\Helper;
use App\Http\Controllers\Controller;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Site_Config;
use App\Services\Account\LoginDeviceLimit;
use App\Support\SiteBranding;

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class Awesome_Admin_Config_Controller extends Controller
{
	private const LOGO_RULES = ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'];

	public function __construct(Account $user)
	{
		if ( ! $user->isAdmin())
		{
			abort(403);
		}
	}

	/**
	 * Display a listing of the resource.
	 */
	public function index()
	{
		$getDetailSiteConfig = Site_Config::find(1);

		return view('awesome_admin.awesome_admin_config', ['data' => $getDetailSiteConfig, 'getListFont' => $this->listDataFonts(), 'getListFontCss' => $this->listDataFileFonts()]);
	}

	/**
	 * Show the form for creating a new resource.
	 */
	public function create()
	{
		//
	}

	/**
	 * Store a newly created resource in storage.
	 */
	public function store()
	{
		//
	}

	/**
	* Display the specified resource.
	*/
	public function show()
	{
		//
	}

	/**
	* Show the form for editing the specified resource.
	*/
	public function edit()
	{
		//
	}

    /**
     * Update the specified resource in storage.
     */
	public function update(Request $request)
	{
		$logoWidthUnit = $request->input('site_logo_width_unit', '%');
		$logoWidthMax = $logoWidthUnit === '%' ? 100 : 500;
		$brandLogoWidthMax = $request->input('site_brand_logo_width_unit', '%') === '%' ? 100 : 500;
		$fontSizeUnit = $request->input('font_size_unit', 'px');
		$fontSizeMin = $fontSizeUnit === 'px' ? 8 : .5;
		$fontSizeMax = $fontSizeUnit === 'px' ? 72 : 4.5;
		$availableFontFamilies = collect(Storage::directories('public/fonts'))
			->map(fn ($directory) => Str::afterLast($directory, '/'))
			->filter(fn ($fontFamily) => Storage::exists('public/fonts/'.$fontFamily.'/fonts.css'))
			->values()
			->all();

		$rules = [
			'file' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
			'site_logo' => self::LOGO_RULES,
			'site_logo_width_value' => ['sometimes', 'required', 'numeric', 'min:1', 'max:'.$logoWidthMax],
			'site_logo_width_unit' => ['sometimes', 'required', Rule::in(SiteBranding::WIDTH_UNITS)],
			'remove_site_logo' => ['sometimes', 'boolean'],
			'site_brand_logo' => self::LOGO_RULES,
			'site_brand_logo_width_value' => ['sometimes', 'required', 'numeric', 'min:1', 'max:'.$brandLogoWidthMax],
			'site_brand_logo_width_unit' => ['sometimes', 'required', Rule::in(SiteBranding::WIDTH_UNITS)],
			'remove_site_brand_logo' => ['sometimes', 'boolean'],
			'site_branding_type' => ['sometimes', 'required', Rule::in(SiteBranding::MODES)],
			'site_branding_icon_layout' => ['sometimes', 'required', Rule::in(SiteBranding::ICON_LAYOUTS)],
			'site_branding_gap' => ['sometimes', 'required', 'integer', 'between:0,32'],
			'font_family' => ['sometimes', 'required', 'string', 'max:32', Rule::in($availableFontFamilies)],
			'font_size' => ['sometimes', 'required', 'numeric', 'min:'.$fontSizeMin, 'max:'.$fontSizeMax],
			'font_size_unit' => ['sometimes', 'required', Rule::in(['px', 'em', 'rem'])],
			'device_login_limit' => ['sometimes', 'required', 'integer', 'min:1', 'max:'.LoginDeviceLimit::MAXIMUM],
			'frontend_branding_type' => ['sometimes', 'required', 'string', Rule::in(SiteBranding::FRONTEND_MODES)],
			'frontend_logo' => self::LOGO_RULES,
			'remove_frontend_logo' => ['sometimes', 'boolean'],
			'frontend_logo_widths' => ['sometimes', 'array:desktop,tablet,mobile'],
		];
		foreach (SiteBranding::FRONTEND_DEVICES as $device)
		{
			$profile = 'frontend_logo_widths.'.$device;
			$unit = $request->input($profile.'.unit') === '%' ? '%' : 'px';
			$rules[$profile] = ['sometimes', 'array:value,unit', 'required_array_keys:value,unit'];
			$rules[$profile.'.value'] = ['nullable', 'numeric', 'decimal:0,2', 'min:1', 'max:'.SiteBranding::widthLimit($unit)];
			$rules[$profile.'.unit'] = ['required_with:'.$profile, 'string', Rule::in(SiteBranding::WIDTH_UNITS)];
		}
		$validated = $request->validate($rules);

		$newFiles = [];
		$obsoleteFiles = [];
		$committed = false;

		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			$getDetailSiteConfig = Site_Config::query()->lockForUpdate()->find(1);

			if ($getDetailSiteConfig)
			{
				$getRequest = $request->except([
					'remove_site_logo', 'site_logo', 'remove_site_brand_logo', 'site_brand_logo', 'site_thumbnail', 'file',
					'frontend_branding_type', 'frontend_logo', 'remove_frontend_logo', 'frontend_logo_widths',
				]);
				$getRequest['enable_ratelimit_login'] = $request->has('enable_ratelimit_login') ? 0 : 1;
				$getRequest['enable_ratelimit_signup'] = $request->has('enable_ratelimit_signup') ? 0 : 1;

				if (isset($validated['frontend_branding_type']))
				{
					$getDetailSiteConfig->frontend_branding_type = $validated['frontend_branding_type'];
				}
				if (isset($validated['frontend_logo_widths']))
				{
					$getDetailSiteConfig->frontend_logo_widths = SiteBranding::frontendLogoWidths(array_replace(
						SiteBranding::frontendLogoWidths($getDetailSiteConfig->frontend_logo_widths),
						$validated['frontend_logo_widths'],
					));
				}

				$logoDirectories = [
					'site_logo' => 'site-logo',
					'site_brand_logo' => 'site-logo',
					'frontend_logo' => SiteBranding::FRONTEND_LOGO_DIRECTORY,
				];
				foreach ($logoDirectories as $field => $directory)
				{
					if (! $request->boolean('remove_'.$field) && ! $request->hasFile($field))
					{
						continue;
					}

					$obsoleteFiles[$directory][] = $getDetailSiteConfig->{$field};
					$getDetailSiteConfig->{$field} = null;
					if (! $request->boolean('remove_'.$field))
					{
						$storedLogo = $this->storeLogoFile($request->file($field), $directory);
						$getDetailSiteConfig->{$field} = $storedLogo;
						$newFiles[$directory][] = $storedLogo;
					}
				}

				// If you upload a file we can detect
				if ($request->hasFile('file'))
				{
					$thumbnail = $this->upload_thumbnail($request->all());
					if (! $thumbnail || ! Storage::disk('public')->exists('thumbnail/'.$thumbnail))
					{
						throw new \RuntimeException(t('Unable to save the site thumbnail.'));
					}

					$obsoleteFiles['thumbnail'][] = $getDetailSiteConfig->site_thumbnail;
					$getDetailSiteConfig->site_thumbnail = $thumbnail;
					$newFiles['thumbnail'][] = $thumbnail;
				}

				$getDetailSiteConfig->fill($getRequest);

				if ($getDetailSiteConfig->save())
				{
					$storedFiles = [
						'site-logo' => [$getDetailSiteConfig->site_logo, $getDetailSiteConfig->site_brand_logo],
						SiteBranding::FRONTEND_LOGO_DIRECTORY => [$getDetailSiteConfig->frontend_logo],
						'thumbnail' => [$getDetailSiteConfig->site_thumbnail],
					];
					foreach ($obsoleteFiles as $directory => $names)
					{
						$unused = array_diff($names, $storedFiles[$directory]);
						DB::afterCommit(fn () => $this->discardLogoFiles($unused, $directory));
					}
					DB::commit();
					$committed = true;

					if ($request->wantsJson()) 
					{
						$response = response()->json(
						[
							'success'   => true,
							'status'    => 'success',
							'message'   => t('Data successfully updated'),
							'branding'  => SiteBranding::resolve($getDetailSiteConfig),
							'frontendBranding' => SiteBranding::resolveFrontend($getDetailSiteConfig),
						]);
					} 
					else 
					{
						$response = redirect()
						->back()
						->with('success', t('Data successfully updated'));
					}
				}
				else
				{
					throw new \RuntimeException(t('Unable to save site configuration.'));
				}
			}
			else
			{
				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'		=> false,
						'status'		=> 'failed',
						'message'		=> t('Data not found')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('failed', t('Data not found'));
				}

				// DB Rollback to get data back if fail to saving
				DB::rollBack();
			}
		}
		catch (\Throwable $th) 
		{
			if (DB::transactionLevel() > 0)
			{
				DB::rollBack();
			}
			if (! $committed)
			{
				foreach ($newFiles as $directory => $names)
				{
					$this->discardLogoFiles($names, $directory);
				}
			}

			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success' 	=> false,
					'status'	=> 'failed',
					'message' 	=> $th->getMessage()
				], 500);
			} 
			else 
			{
				$response = redirect()
					->back()
					->withInput()
					->with('error', $th->getMessage());
			}
		} 
		finally 
		{
			return $response;
		}
	}

	private function storeLogoFile(UploadedFile $file, string $directory): string
	{
		$path = Storage::disk('public')->putFile($directory, $file);
		if ($path === false)
		{
			throw new \RuntimeException(t('Unable to save the branding image.'));
		}

		return basename($path);
	}

	private function discardLogoFiles(array $names, string $directory): void
	{
		foreach (array_unique(array_filter($names)) as $name)
		{
			try
			{
				if (basename($name) === $name && ! Storage::disk('public')->delete($directory.'/'.$name))
				{
					logger()->warning('Unable to remove unused branding file.', ['file' => $name, 'directory' => $directory]);
				}
			}
			catch (\Throwable $exception)
			{
				report($exception);
			}
		}
	}

	public function listData()
	{
		$getDetailSiteConfig = Site_Config::find(1);

		return response()->json(['success' => true, 'status' => 'success', 'data' => $getDetailSiteConfig]);
	}

	public function siteLogo($fileName)
	{
		$filePath = 'site-logo/'.$fileName;

		abort_unless(basename($fileName) === $fileName && Storage::disk('public')->exists($filePath), 404);

		return Storage::disk('public')->response($filePath);
	}

	public function listDataFonts()
	{
		$directories = Storage::directories('public/fonts');
		$output = [];

		$i = 0;
		foreach ($directories as $key => $value) 
		{
			$fontName[$i] = Str::replace('public/fonts/', '', $value); 
			$fontName[$i] = Str::replace('-', ' ', $fontName[$i]); 
			$fontName[$i] = Str::replace('_', ' ', $fontName[$i]); 
			$fontName[$i] = Str::ucwords($fontName[$i]); 

			$fontCode[$i] = Str::replace('public/fonts/', '', $value); 

			$output[$i]['name'] = $fontName[$i];
			$output[$i]['code'] = $fontCode[$i];

			$i++;
		}

		// return $output;
		return response()->json(['success' => true, 'status' => 'success', 'data' => $output]);
	}

	public function listDataFileFonts()
	{
		$files = Storage::allFiles('public/fonts');
		$output = [];

		$i = 0;
		foreach ($files as $key => $value) 
		{
			if (Str::of($value)->containsAll(['fonts', 'css'], ignoreCase: true) == true)
			{
				$stringChanged = Str::swap(['public' => 'storage'], $value);

				// $output[$i] = $string;
				$output[$i] = '<link href="'.asset($stringChanged.'?v=').time().'" rel="stylesheet">';

				$i++;
			}
		}

		return $output;
		// return response()->json(['success' => true, 'status' => 'success', 'data' => $output]);
	}

	public function listDataFileFontsBySlug($idOrSlug)
	{
		$files = Storage::allFiles('public/fonts/'.$idOrSlug);
		$output = [];

		$i = 0;
		foreach ($files as $key => $value) 
		{
			$output[$i] = $value;

			$i++;
		}

		return response()->json(['success' => true, 'status' => 'success', 'data' => $output]);
	}

	public function listDataFileFontForPreview($idOrSlug)
	{
		$files = Storage::allFiles('public/fonts/'.$idOrSlug);
		$output = [];

		$i = 0;
		foreach ($files as $key => $value) 
		{
			if (Str::of($value)->containsAll(['regular', 'woff2'], ignoreCase: true) == true)
			{
				$output[$i] = $value;

				$i++;
			}
		}

		return response()->json(['success' => true, 'status' => 'success', 'data' => $output]);
	}

	public function upload_thumbnail(array $attr)
	{
		if ( ! empty($attr['file']))
		{
			$file = $attr['file'];
			$path = 'thumbnail';

			if (is_string($attr['file']))
			{
				if ( ! preg_match('/^data:image\/(\w+);base64,/', $file))
				{
					return false;
				}

				$imageData 		= substr($file, strpos($file, ',') + 1);
				$decodedImage 	= base64_decode($imageData, true);

				if ( ! $decodedImage || ! $this->isValidImage($decodedImage))
				{
					return false;
				}

				$uploadedFile 	= Helper::decodeBase64($file, $path, $attr['key'], "tmp", null, 2);
				$fileType   	= Helper::getFileType($file);
				$fileExtension  = explode('/', $fileType)[1];
			}
			else
			{
				$uploadedFile 	= $this->uploadFile($file, $path);
				$extension 		= $file->extension();
			}

			return $uploadedFile;
		}
	}

	public function getImageURL($path = 'photos', $fileImage = '')
	{
		if (Storage::disk('public')->exists($path.'/'.$fileImage))
		{
			return Storage::url($path.'/'.$fileImage);
		}

		return null;
	}

	protected function uploadFile($file, $type = "photos")
	{
		if ($file) 
		{
			$fileName = uniqid("{$type}_").'.'.$file->getClientOriginalExtension();
			$file->storeAs("{$type}", $fileName, 'public');

			return $fileName;
		}

		return null;
	}

	private function isValidImage($data)
	{
		// Write your validation logic here
		// For example, you can use getimagesize or imagecreatefromstring
		// Here's a simple example using getimagesize:
		$imageInfo = getimagesizefromstring($data);

		return $imageInfo !== false;
	}

	public function testURL()
	{
		// $url = Storage::url('thumbnail/thumbnail_668f8eda8ba90.png');

		// if (Storage::disk('public')->exists('thumbnail/thumbnail_668f8eda8ba90.png'))
		// {
		// 	echo '<img src="'.$url.'" style="max-width: 100%">';
		// }
		// else
		// {
		// 	echo 'Image not found';
		// }

		// echo Storage::disk('public')->exists('thumbnail/thumbnail_668f8eda8ba90.png');

		// // echo '<img src="'.$url.'" style="max-width: 100%">';
		// echo $url;
		// exit;

		echo $this->getImageURL('thumbnail', 'thumbnail_668f8eda8ba90.png');
		exit;
	}
}
