<?php

namespace App\Http\Requests;

use App\Models\Hyperlink;
use App\Rules\ShotSlugIsAvailable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PurchasePremiumSlugRequest extends FormRequest
{
    public function authorize(): bool
    {
        $hyperlink = $this->route('hyperlink');

        return $hyperlink instanceof Hyperlink
            && $this->user()?->id === $hyperlink->user_id
            && ! $hyperlink->is_premium_slug;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $hyperlink = $this->route('hyperlink');
        $hyperlinkId = $hyperlink instanceof Hyperlink ? $hyperlink->id : null;

        return [
            'shot_slug' => [
                'required',
                'string',
                'min:3',
                'max:4',
                'regex:/^(?=.*[A-Za-z0-9])[A-Za-z0-9\-_.~]+$/',
                Rule::unique('hyperlinks', 'shot_slug')->ignore($hyperlinkId),
                new ShotSlugIsAvailable,
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'shot_slug.min' => 'A premium short link must be exactly 3 or 4 characters.',
            'shot_slug.max' => 'A premium short link must be exactly 3 or 4 characters.',
            'shot_slug.regex' => 'Use only letters, numbers, and - _ . ~ characters.',
            'shot_slug.unique' => 'This short link is already taken.',
        ];
    }
}
