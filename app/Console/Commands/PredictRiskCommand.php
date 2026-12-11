<?php

namespace App\Console\Commands;

use App\Models\RiskPrediction;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Process;
use JsonException;

#[Signature('aquamap:predict-risk')]
#[Description('Run the ML pipeline and write household risk predictions')]
class PredictRiskCommand extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $python = config('ml.python_bin', 'python');
        $mlPath = base_path('ml');
        $historyPath = 'data/history.csv';
        $featuresPath = 'data/features.csv';
        $modelPath = 'output/best_model.joblib';

        $commands = [
            [$python, 'export_data.py', '--output', $historyPath],
            [$python, 'features.py', '--input', $historyPath, '--output', $featuresPath],
            [$python, 'predict.py', '--input', $featuresPath, '--model', $modelPath],
        ];

        $result = null;
        foreach ($commands as $command) {
            $result = Process::path($mlPath)->run($command);
            if (! $result->successful()) {
                $this->error($result->errorOutput() ?: 'The ML process failed.');

                return self::FAILURE;
            }
        }

        try {
            $predictions = json_decode($result->output(), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            $this->error('ML prediction output was not valid JSON.');

            return self::FAILURE;
        }

        if (! is_array($predictions)) {
            $this->error('ML prediction output did not contain a prediction list.');

            return self::FAILURE;
        }

        DB::transaction(function () use ($predictions) {
            foreach ($predictions as $prediction) {
                RiskPrediction::updateOrCreate(
                    [
                        'household_id' => $prediction['household_id'],
                        'prediction_month' => $prediction['prediction_month'],
                    ],
                    [
                        'risk_score' => $prediction['risk_score'],
                        'model_name' => $prediction['model_name'],
                        'feature_snapshot' => $prediction['feature_snapshot'],
                    ],
                );
            }
        });

        $this->info(count($predictions).' household risk predictions saved.');

        return self::SUCCESS;
    }
}
