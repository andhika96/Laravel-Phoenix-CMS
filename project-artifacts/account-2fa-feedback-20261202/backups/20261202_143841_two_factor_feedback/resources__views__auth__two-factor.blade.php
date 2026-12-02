@extends('auth.auth_layout')

@section('auth-page', 'login')
@section('auth-template', 'two-factor')
@section('title', t('Verify your sign-in'))

@push('meta')
    <meta name="referrer" content="no-referrer">
    <script>
        try {
            document.documentElement.dataset.bsTheme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
        } catch {
            document.documentElement.dataset.bsTheme = 'light';
        }
    </script>
@endpush

@push('css')
    <link rel="stylesheet" href="{{ asset('assets/css/auth/device-limit.css') }}?v={{ filemtime(public_path('assets/css/auth/device-limit.css')) }}">
@endpush

@section('content')
    @php($identity = \App\Support\SiteBranding::resolve(site_config()))
    <main class="device-limit-screen">
        <div class="device-limit-wrap" style="max-width: 29rem">
            <div class="device-limit-brand">
                <img src="{{ $identity['defaultSrc'] }}" alt="">
                <span>{{ $identity['siteName'] }}</span>
            </div>
            <section class="device-limit-card" aria-labelledby="two-factor-login-title">
                <header class="device-limit-heading">
                    <span class="device-limit-mark" aria-hidden="true"><i class="fas fa-shield-alt"></i></span>
                    <div>
                        <h1 id="two-factor-login-title">{{ t('Verify your sign-in') }}</h1>
                        <p class="device-limit-muted mb-0">{{ t($recovery
                            ? 'Enter one of your unused recovery codes.'
                            : 'Enter the six-digit code from your authenticator app.') }}</p>
                    </div>
                </header>
                <form method="post" action="{{ route('cms.core.auth.login.two-factor.verify') }}">
                    @csrf
                    <div class="mb-3">
                        <label class="form-label" for="two-factor-login-code">{{ t($recovery ? 'Recovery code' : 'Authentication code') }}</label>
                        <input id="two-factor-login-code" class="form-control @error('factor') is-invalid @enderror"
                            name="{{ $recovery ? 'recovery_code' : 'code' }}" @if ($recovery) maxlength="40" autocomplete="off"
                            @else inputmode="numeric" maxlength="6" autocomplete="one-time-code" @endif spellcheck="false" required
                            @error('factor') aria-describedby="two-factor-login-error" aria-invalid="true" @enderror>
                        @error('factor')
                            <div class="invalid-feedback" id="two-factor-login-error" role="alert">{{ $message }}</div>
                        @enderror
                    </div>
                    <div class="d-flex gap-2 flex-wrap">
                        <button type="submit" class="btn btn-larapx">{{ t('Verify and continue') }}</button>
                        <a class="btn btn-outline-secondary device-limit-secondary d-inline-flex align-items-center" href="{{ route('cms.core.auth.login') }}">{{ t('Back to sign in') }}</a>
                    </div>
                </form>
                <a class="d-inline-block mt-3" href="{{ route('cms.core.auth.login.two-factor', $recovery ? [] : ['recovery' => 1]) }}">
                    {{ t($recovery ? 'Use authenticator code' : 'Use a recovery code') }}
                </a>
            </section>
        </div>
    </main>
@endsection
