<section class="ph-content rounded p-4 account-two-factor" aria-labelledby="account-two-factor-title">
    @php
        $managing = in_array($twoFactorStep, ['regenerate', 'disable'], true);
        $errorNotice = \Illuminate\Support\Arr::first($twoFactorErrors)[0] ?? null;
        $titles = [
            'password' => 'Confirm your password',
            'scan' => 'Set up authenticator',
            'codes' => 'Recovery codes',
            'regenerate' => 'Generate new recovery codes',
            'disable' => 'Turn off 2FA',
        ];
    @endphp

    @if ($errorNotice !== null)
        @include('components.notice-toast', ['noticeMessage' => t($errorNotice), 'noticeTone' => 'danger'])
    @elseif ($twoFactorNotice)
        @include('components.notice-toast', ['noticeMessage' => t($twoFactorNotice)])
    @endif

    <header class="d-flex align-items-start gap-3 mb-3">
        <span class="account-device-icon flex-shrink-0" aria-hidden="true"><i class="fas fa-shield-alt"></i></span>
        <div>
            <h5 class="mb-1" id="account-two-factor-title">{{ t($titles[$twoFactorStep] ?? 'Two-Factor Authentication') }}</h5>
            @if ($twoFactorStep === 'summary')
                <p class="text-body-secondary mb-0">{{ t('Protect your account with a code from an authenticator app.') }}</p>
            @endif
        </div>
    </header>

    @if (isset($twoFactorErrors['setup']))
        <p class="alert alert-warning py-2" role="alert">{{ t($twoFactorErrors['setup'][0]) }}</p>
    @endif

    @if ($twoFactorStep === 'summary')
        <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap border-top border-bottom py-3 mb-3">
            <div>
                <h6 class="mb-1">{{ t('Authenticator app') }}</h6>
                <p class="text-body-secondary mb-0">
                    @if ($twoFactorSettings)
                        {{ t('Enabled on {1}. Recovery codes remaining: {2}.', $twoFactorSettings->confirmed_at->translatedFormat('j M Y'), count($twoFactorSettings->recovery_code_hashes)) }}
                    @else
                        {{ t('Use Google Authenticator or another TOTP-compatible app.') }}
                    @endif
                </p>
            </div>
            <span class="badge rounded-pill {{ $twoFactorSettings ? 'text-bg-success' : 'text-bg-secondary' }}">
                {{ t($twoFactorSettings ? 'Enabled' : 'Not set up') }}
            </span>
        </div>
        <div class="d-flex flex-wrap gap-2">
            @if ($twoFactorSettings)
                <a class="btn btn-outline-secondary" data-two-factor-link href="{{ route('cms.core.account.two-factor', ['step' => 'regenerate']) }}">{{ t('Generate new recovery codes') }}</a>
                <a class="btn btn-outline-danger" data-two-factor-link href="{{ route('cms.core.account.two-factor', ['step' => 'disable']) }}">{{ t('Turn off 2FA') }}</a>
            @else
                <a class="btn ph-btn-theme" data-two-factor-link href="{{ route('cms.core.account.two-factor', ['step' => 'password']) }}">{{ t('Set up authenticator') }}</a>
            @endif
        </div>
    @elseif ($twoFactorStep === 'password' || $managing)
        @if ($managing)
            <p class="text-body-secondary">{{ t($twoFactorStep === 'disable'
                ? 'New sign-ins will use your password without an authenticator code.'
                : 'New recovery codes replace all existing recovery codes.') }}</p>
        @endif
        <form data-two-factor-form method="post" action="{{ $managing
            ? route('cms.core.account.two-factor.manage', ['operation' => $twoFactorStep])
            : route('cms.core.account.two-factor.setup') }}">
            @csrf
            <div class="mb-3">
                <label class="form-label" for="two-factor-password">{{ t('Current password') }}</label>
                <input class="form-control @if(isset($twoFactorErrors['current_password'])) is-invalid @endif"
                    type="password" id="two-factor-password" name="current_password" autocomplete="current-password" required>
                @if (isset($twoFactorErrors['current_password']))
                    <div class="invalid-feedback" role="alert">{{ t($twoFactorErrors['current_password'][0]) }}</div>
                @endif
            </div>
            @if ($managing && ! $twoFactorRecent)
                <div class="mb-3">
                    <label class="form-label" for="two-factor-manage-code">{{ t('Authentication code') }}</label>
                    <input class="form-control @if(isset($twoFactorErrors['code'])) is-invalid @endif" id="two-factor-manage-code"
                        name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code">
                    @if (isset($twoFactorErrors['code']))
                        <div class="invalid-feedback" role="alert">{{ t($twoFactorErrors['code'][0]) }}</div>
                    @endif
                </div>
                <details class="mb-3" @if(isset($twoFactorErrors['recovery_code'])) open @endif>
                    <summary>{{ t('Use a recovery code') }}</summary>
                    <label class="form-label mt-2" for="two-factor-manage-recovery">{{ t('Recovery code') }}</label>
                    <input class="form-control @if(isset($twoFactorErrors['recovery_code'])) is-invalid @endif" id="two-factor-manage-recovery"
                        name="recovery_code" maxlength="40" autocomplete="off" spellcheck="false">
                    @if (isset($twoFactorErrors['recovery_code']))
                        <div class="invalid-feedback" role="alert">{{ t($twoFactorErrors['recovery_code'][0]) }}</div>
                    @endif
                </details>
            @endif
            <div class="d-flex flex-wrap gap-2">
                <button type="submit" class="btn {{ $twoFactorStep === 'disable' ? 'btn-outline-danger' : 'ph-btn-theme' }}">
                    {{ t($managing ? $titles[$twoFactorStep] : 'Continue') }}
                    <span class="spinner-border spinner-border-sm ms-1 d-none" data-two-factor-spinner aria-hidden="true"></span>
                </button>
                <a class="btn btn-outline-secondary" data-two-factor-link href="{{ route('cms.core.account.two-factor') }}">{{ t('Cancel') }}</a>
            </div>
        </form>
    @elseif ($twoFactorStep === 'scan')
        <div class="row g-3 align-items-start">
            <div class="col-12 col-lg-auto">
                <img class="two-factor-qr" src="{{ $twoFactorQr }}" width="166" height="166" alt="{{ t('Authenticator setup QR code') }}">
            </div>
            <div class="col">
                <p class="mb-2 text-body-secondary">{{ t('Scan the QR code with your authenticator app, or enter the setup key manually.') }}</p>
                <details class="mb-3">
                    <summary>{{ t('Enter setup key manually') }}</summary>
                    <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
                        <code class="text-break user-select-all" data-two-factor-key>{{ $twoFactorKey }}</code>
                        <button class="btn btn-outline-secondary btn-sm" type="button" data-two-factor-copy="key">{{ t('Copy key') }}</button>
                    </div>
                </details>
                <form data-two-factor-form method="post" action="{{ route('cms.core.account.two-factor.confirm') }}">
                    @csrf
                    <div class="mb-3">
                        <label class="form-label" for="two-factor-setup-code">{{ t('Authentication code') }}</label>
                        <input class="form-control @if(isset($twoFactorErrors['code'])) is-invalid @endif" id="two-factor-setup-code"
                            name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required>
                        @if (isset($twoFactorErrors['code']))
                            <div class="invalid-feedback" role="alert">{{ t($twoFactorErrors['code'][0]) }}</div>
                        @endif
                    </div>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="submit" class="btn ph-btn-theme">
                            {{ t('Verify and enable') }}
                            <span class="spinner-border spinner-border-sm ms-1 d-none" data-two-factor-spinner aria-hidden="true"></span>
                        </button>
                        <button type="submit" class="btn btn-outline-secondary" formnovalidate formaction="{{ route('cms.core.account.two-factor.cancel') }}">
                            {{ t('Cancel') }}
                            <span class="spinner-border spinner-border-sm ms-1 d-none" data-two-factor-spinner aria-hidden="true"></span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    @elseif ($twoFactorStep === 'codes')
        <p class="text-body-secondary">{{ t('Store these codes somewhere safe. Each code can be used once. You can generate a new set from this page.') }}</p>
        <ul class="two-factor-codes list-unstyled bg-body-tertiary border rounded p-3 mb-3" aria-label="{{ t('Recovery codes') }}">
            @foreach ($twoFactorCodes as $code)
                <li><code class="text-body text-break user-select-all" data-two-factor-recovery>{{ $code }}</code></li>
            @endforeach
        </ul>
        <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-outline-secondary" data-two-factor-copy="codes">{{ t('Copy codes') }}</button>
            <button type="button" class="btn btn-outline-secondary" data-two-factor-download>{{ t('Download codes') }}</button>
            <a class="btn ph-btn-theme" data-two-factor-link href="{{ route('cms.core.account.two-factor') }}">{{ t('Done') }}</a>
        </div>
    @endif
    <p class="small mt-2 mb-0" data-two-factor-status role="status"
        data-copied="{{ t('Copied.') }}" data-copy-error="{{ t('Select the text and copy it manually.') }}"></p>
</section>
