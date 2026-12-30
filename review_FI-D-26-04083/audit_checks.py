#!/usr/bin/env python3
"""Reproducible arithmetic and protocol-consistency checks for FI-D-26-04083.

These checks use only values printed in the manuscript and publicly reported in
the cited source's abstract. They do not re-run the authors' models.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

OUT = Path(__file__).resolve().parent / "audit_results.json"


def exact_two_sided_binomial(k: int, n: int, p0: float) -> float:
    """Exact two-sided binomial p-value using the probability-ordering method."""
    def pmf(x: int) -> float:
        return math.comb(n, x) * p0 ** x * (1 - p0) ** (n - x)

    observed = pmf(k)
    return sum(pmf(x) for x in range(n + 1) if pmf(x) <= observed + 1e-15)


checks = {
    "manuscript_counts": {
        "dataset_A_total_records": 344 * 10,
        "dataset_A_training_repetitions": 344 * 8,
        "dataset_A_test_repetitions": 344 * 2,
        "random_walk_states": 400 * 100,
        "random_walk_training_states": 350 * 100,
        "random_walk_validation_states": 50 * 100,
        "dataset_B_total_records": 651 * 10,
        "dataset_B_20pct_holdout": 651 * 0.20,
        "dataset_B_source_abstract_reference_points": 517,
        "dataset_B_manuscript_reference_points": 651,
        "difference_reference_points": 651 - 517,
    },
    "ratio_checks": {
        "mean_reduction_ARC_vs_static_W3KNN_pct": (0.59 - 0.49) / 0.59 * 100,
        "rmse_reduction_ARC_vs_static_W3KNN_pct": (1.17 - 0.82) / 1.17 * 100,
        "seed_channel_effect_over_physics_mean_ratio": (1.284 - 0.687) / 0.018,
        "dataset_B_RF_plus_Mag_mean_gain_official_m": 2.04 - 1.66,
        "dataset_B_RF_plus_Mag_mean_gain_holdout_m": 2.90 - 2.70,
        "dataset_B_ARC_RMSE_reduction_vs_RF_Mag_official_pct": (2.69 - 2.30) / 2.69 * 100,
        "dataset_B_ARC_RMSE_reduction_vs_RF_Mag_holdout_pct": (3.81 - 2.73) / 3.81 * 100,
        "spacing_2m_to_4m_PI_NGRC_pct": (1.52 - 1.44) / 1.44 * 100,
        "spacing_2m_to_4m_GeoFormer_CF_pct": (1.49 - 1.44) / 1.44 * 100,
        "spacing_2m_to_4m_ARC_Pos_pct": (1.59 - 1.38) / 1.38 * 100,
    },
    "exact_binomial_checks": {
        "cover_303_of_344_pct": 303 / 344 * 100,
        "p_two_sided_303_of_344_vs_0.90": exact_two_sided_binomial(303, 344, 0.90),
        "cover_304_of_344_pct": 304 / 344 * 100,
        "p_two_sided_304_of_344_vs_0.90": exact_two_sided_binomial(304, 344, 0.90),
    },
    "protocol_flags": {
        "deterministic_W3KNN_varies_across_10_reported_seeds": {"mean": 0.56, "sd": 0.02},
        "implication": "Regime C must vary the train/test repetition draw; model seeds alone cannot change deterministic W3KNN.",
        "spatial_paired_test_exact_floor_n5_two_sided": 2 / 2**5,
        "spatial_holm_comparisons": 6,
        "table7_RF_plus_Mag_improvement_vs_RF_official_m": 2.04 - 1.66,
        "table7_RF_plus_Mag_improvement_vs_RF_holdout_m": 2.90 - 2.70,
        "manuscript_claim_at_most_m": 0.04,
        "physics_informed_4m_range_excluding_ARC_m": [1.49, 1.52],
        "ARC_4m_error_m": 1.59,
    },
}

OUT.write_text(json.dumps(checks, indent=2, ensure_ascii=False), encoding="utf-8")
print(json.dumps(checks, indent=2))
