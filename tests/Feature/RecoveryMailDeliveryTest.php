<?php

namespace Tests\Feature;

use App\Mail\ForgotPasswordMail;
use Illuminate\Mail\Mailer;
use Illuminate\Mail\PendingMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Mockery;
use PHPUnit\Framework\Attributes\TestWith;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\CmsDatabaseTestCase;

class RecoveryMailDeliveryTest extends CmsDatabaseTestCase
{
    #[TestWith([true, true])]
    #[TestWith([true, false])]
    #[TestWith([false, true])]
    #[TestWith([false, false])]
    public function test_delivery_response(bool $delivered, bool $json): void
    {
        $email = 'editor@example.test';
        $mailer = Mockery::mock(Mailer::class);
        $pending = Mockery::mock(PendingMail::class);
        Mail::shouldReceive('build')->once()->andReturn($mailer);
        $mailer->shouldReceive('alwaysFrom')->once();
        $mailer->shouldReceive('to')->once()->with($email)->andReturn($pending);
        $send = $pending->shouldReceive('send')->once()->with(Mockery::on(function (ForgotPasswordMail $mail) {
            $code = DB::table('accounts')->where('id', 1)->value('recovery_code');
            return strlen($code) === 22 && $mail->mailData['link_button'] === url('auth/recoveryaccount?code='.$code);
        }));
        if (! $delivered) {
            $send->andThrow(new TransportException('Test SMTP unavailable'));
        }

        $status = $delivered ? 'success' : 'failed';
        $message = $delivered
            ? 'The password reset link has been sent to your email, please check your inbox or email spam folder'
            : 'Failed to send';
        if ($json) {
            $this->postJson('/auth/forgotpassword', ['email' => $email])
                ->assertStatus($delivered ? 200 : 500)
                ->assertExactJson(['success' => $delivered, 'status' => $status, 'message' => $message]);
        } else {
            $this->from('/auth/forgotpassword')->post('/auth/forgotpassword', ['email' => $email])
                ->assertRedirect('/auth/forgotpassword')
                ->assertSessionHas($delivered ? 'success' : 'error', $message);
        }
    }
}
