<?php

namespace App\Http\Controllers\Web\Awesome_Admin;

use App\Http\Controllers\Controller;
use App\Models\Awesome_Admin\Account;
use App\Services\CmsStorage\StorageProfiles;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class StorageSettingsController extends Controller
{
    private const INDEX = 'cms.admin.awesome_admin.storage';

    public function index(Request $request, StorageProfiles $profiles): View
    {
        $this->authorizeAdmin($request);
        $overview = $profiles->overview();
        $selection = $request->query('edit');
        $editing = null;
        if (is_string($selection) && $selection !== 'new') {
            $editing = collect($overview['profiles'])->firstWhere('id', $selection);
            abort_if($editing === null, 404);
        }

        return view('awesome_admin.awesome_admin_storage', ['storage' => [
            ...$overview,
            'edit' => $selection === 'new' ? 'new' : ($editing['id'] ?? null),
        ]]);
    }

    public function save(Request $request, StorageProfiles $profiles, ?string $profile = null): JsonResponse|RedirectResponse
    {
        $this->authorizeAdmin($request);
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:80'],
            'driver' => ['required', Rule::in(['local', 's3'])],
            'revision' => [$profile === null ? 'nullable' : 'required', 'string', 'max:40'],
            'provider' => ['exclude_unless:driver,s3', 'required', Rule::in(array_keys($profiles->overview()['providers']))],
            'bucket' => ['exclude_unless:driver,s3', 'required', 'regex:/\A[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]\z/', 'not_regex:/\.\.|\.-|-\./'],
            'region' => ['exclude_unless:driver,s3', 'required', 'string', 'max:40', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/'],
            'root' => ['exclude_unless:driver,s3', 'nullable', 'string', 'max:120', 'regex:/\A[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\z/'],
            'access_key' => ['exclude_unless:driver,s3', 'nullable', 'required_with:secret_key', 'string', 'max:200'],
            'secret_key' => ['exclude_unless:driver,s3', 'nullable', 'required_with:access_key', 'string', 'max:250'],
        ]);
        if ($request->expectsJson()) {
            $input = $validator->validate();
            $profiles->save($profile, $input, $profile === null ? null : $input['revision']);

            return $this->response($request, $profiles, 'Profil storage disimpan.');
        }

        $formRedirect = redirect()->route(self::INDEX, ['edit' => $profile ?? 'new'])
            ->withInput($request->except(['access_key', 'secret_key', '_token']));
        if ($validator->fails()) {
            return $formRedirect->withErrors($validator);
        }

        try {
            $input = $validator->validated();
            $profiles->save($profile, $input, $profile === null ? null : $input['revision']);
        } catch (ValidationException $exception) {
            return $formRedirect->withErrors($exception->errors());
        } finally {
            // The form redirect only carries non-secret fields.
            $request->request->remove('access_key');
            $request->request->remove('secret_key');
        }

        $request->session()->forget('_old_input');

        return $this->response($request, $profiles, 'Profil storage disimpan.');
    }

    public function test(Request $request, StorageProfiles $profiles, string $profile): JsonResponse|RedirectResponse
    {
        $this->authorizeAdmin($request);
        $data = $request->validate(['revision' => ['required', 'string', 'max:40']]);
        $result = $profiles->test($profile, $data['revision']);

        if (!$request->expectsJson()) {
            return redirect()->route(self::INDEX)->with('storage_test', ['profile' => $profile, ...$result]);
        }

        return $this->response($request, $profiles, $result['passed'] ? 'Koneksi berhasil.' : 'Koneksi gagal. Periksa konfigurasi dan izin storage.');
    }

    public function activate(Request $request, StorageProfiles $profiles, string $profile): JsonResponse|RedirectResponse
    {
        $this->authorizeAdmin($request);
        $data = $request->validate([
            'revision' => ['required', 'string', 'max:40'],
            'expected_active' => ['required', 'string', 'max:40'],
        ]);
        $profiles->activate($profile, $data['revision'], $data['expected_active'], $request->user()->getAuthIdentifier());

        return $this->response($request, $profiles, 'Profil aktif diperbarui.');
    }

    public function remove(Request $request, StorageProfiles $profiles, string $profile): JsonResponse|RedirectResponse
    {
        $this->authorizeAdmin($request);
        $data = $request->validate(['revision' => ['required', 'string', 'max:40']]);
        $profiles->remove($profile, $data['revision']);

        return $this->response($request, $profiles, 'Profil storage dihapus.');
    }

    private function response(Request $request, StorageProfiles $profiles, string $message): JsonResponse|RedirectResponse
    {
        return $request->expectsJson()
            ? response()->json(['success' => true, 'status' => 'success', 'message' => $message, 'data' => $profiles->overview()])
            : redirect()->route(self::INDEX)->with('storage_success', $message);
    }

    private function authorizeAdmin(Request $request): void
    {
        $user = $request->user();
        abort_unless($user instanceof Account && $user->hasRole(['Super Admin', 'Administrator']), 403);
    }
}
