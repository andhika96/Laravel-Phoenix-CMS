<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\Notification\LPNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notifications = LPNotification::where('to_id', $request->user()->getKey())
            ->select(['id', 'from_fullname', 'type', 'icon', 'title', 'message', 'hasread', 'created_at'])
            ->latest('id')->paginate(25);

        return response()->json($notifications);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        $notification = LPNotification::where('to_id', $request->user()->getKey())->findOrFail($id);
        $notification->update(['hasread' => 1]);

        return response()->json(['data' => $notification->only(['id', 'hasread'])]);
    }
}
