<?php

namespace Tests\Unit;

use App\Services\GcashEmailParser;
use Tests\TestCase;

class GcashEmailParserTest extends TestCase
{
    public function test_placeholder_sample_email_is_parsed(): void
    {
        $content = <<<'EMAIL'
GCASH_PAYMENT|SUL-POB-000001|360.00|2026-12-11 10:30:00
GCASH_PAYMENT|SUL-TAL-000002|375.00|2026-12-11 11:15:00
EMAIL;

        $payments = app(GcashEmailParser::class)->parse($content);

        $this->assertCount(2, $payments);
        $this->assertSame('SUL-POB-000001', $payments[0]['reference_number']);
        $this->assertSame(360.0, $payments[0]['amount']);
        $this->assertTrue($payments[0]['source_data']['placeholder_format']);
        $this->assertTrue($payments[0]['source_data']['payment_date_provided']);
    }
}
