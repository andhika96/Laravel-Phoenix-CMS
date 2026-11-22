<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\Awesome_Admin\Header_Navigation_Setting;
use App\Models\Awesome_Admin\SMTP;
use App\Models\Awesome_Admin\Themes;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use Illuminate\Http\JsonResponse;

class AdminDataController extends Controller
{
    public function config(): JsonResponse
    {
        return response()->json([
            'data' => site_config()?->only(['site_name', 'font_family', 'font_size', 'font_size_unit', 'management_menu']),
        ]);
    }

    public function themes(): JsonResponse
    {
        return response()->json(Themes::select(['id', 'theme_name', 'theme_code', 'theme_version'])->orderBy('id')->paginate(25));
    }

    public function smtp(): JsonResponse
    {
        return response()->json(SMTP::select(['id', 'smtp_service', 'smtp_host', 'smtp_port', 'smtp_encryption'])->orderBy('id')->paginate(25));
    }

    public function headerNavigation(): JsonResponse
    {
        $setting = Header_Navigation_Setting::where('menu_page', 'awesome_admin')->first();

        return response()->json([
            'data' => [
                'is_active' => $setting?->is_active ?? true,
                'config' => FrontendHeaderNavigationConfigNormalizer::normalize($setting?->config_json ?? []),
            ],
        ]);
    }
}
