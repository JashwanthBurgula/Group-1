"""Validate TGPSC Group-I Prep Platform syllabus, crosswalk, level map, and lesson JSON files."""

from __future__ import annotations

import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent


def load_json(rel_path: str) -> dict:
    """Load and parse a JSON file relative to the repository root."""
    path = ROOT / rel_path
    if not path.exists():
        raise FileNotFoundError(f"Missing required file: {rel_path}")
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def collect_unit_ids(syllabus: dict) -> tuple[set[str], set[str], set[str]]:
    """Return (paper_ids, unit_ids, section_ids) from an official syllabus document."""
    paper_ids: set[str] = set()
    unit_ids: set[str] = set()
    section_ids: set[str] = set()

    for paper in syllabus["papers"]:
        pid = paper["paperId"]
        assert pid not in paper_ids, f"Duplicate paperId: {pid}"
        paper_ids.add(pid)

        for item in paper.get("items", []):
            uid = item["unitId"]
            assert uid not in unit_ids, f"Duplicate unitId: {uid}"
            unit_ids.add(uid)

        for part in paper.get("parts", []):
            for unit in part["units"]:
                uid = unit["unitId"]
                assert uid not in unit_ids, f"Duplicate unitId: {uid}"
                unit_ids.add(uid)

        for sec in paper.get("sections", []):
            sid = sec["sectionId"]
            assert sid not in section_ids, f"Duplicate sectionId: {sid}"
            section_ids.add(sid)

    return paper_ids, unit_ids, section_ids


def validate_lesson(rel_path: str) -> None:
    """Validate a 6-step Sunny lesson file and all internal source references."""
    lesson = load_json(rel_path)
    assert lesson["documentType"] == "sunny_lesson", f"{rel_path}: wrong documentType"
    assert lesson["reviewStatus"] in {"human_verified", "draft"}

    source_ids = {src["id"] for src in lesson["sources"]}
    assert source_ids, f"{rel_path}: no sources defined"

    steps = lesson["steps"]
    expected_steps = {
        "sunnyScript",
        "notesAndMnemonic",
        "examplesAndTimeline",
        "quickCheck",
        "lessonQuiz",
        "flashcards",
    }
    assert set(steps.keys()) == expected_steps, f"{rel_path}: steps mismatch {set(steps.keys())}"

    for seg in steps["sunnyScript"]:
        assert seg["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {seg['sourceRefId']}"

    for note in steps["notesAndMnemonic"]["onePageNotes"]:
        assert note["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {note['sourceRefId']}"

    for item in steps["examplesAndTimeline"]["items"]:
        assert item["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {item['sourceRefId']}"

    qc = steps["quickCheck"]
    assert qc["isGated"] is False, f"{rel_path}: quickCheck must not be gated"
    assert 3 <= len(qc["questions"]) <= 5, f"{rel_path}: quickCheck must have 3-5 questions"
    for q in qc["questions"]:
        assert q["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {q['sourceRefId']}"
        assert q["correctOptionId"] in {o["id"] for o in q["options"]}

    quiz = steps["lessonQuiz"]
    assert quiz["isGated"] is True, f"{rel_path}: lessonQuiz must be gated"
    assert quiz["passingScorePercent"] == 70, f"{rel_path}: passingScorePercent must be 70"
    assert len(quiz["questions"]) >= 5, f"{rel_path}: lessonQuiz needs >= 5 questions"
    for q in quiz["questions"]:
        assert q["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {q['sourceRefId']}"
        assert q["correctOptionId"] in {o["id"] for o in q["options"]}

    assert len(steps["flashcards"]) >= 3, f"{rel_path}: needs >= 3 flashcards"
    for fc in steps["flashcards"]:
        assert fc["sourceRefId"] in source_ids, f"{rel_path}: unknown sourceRefId {fc['sourceRefId']}"

    if "sunnyAssist" in lesson:
        for chunk in lesson["sunnyAssist"]["ragChunks"]:
            assert chunk["sourceRefId"] in source_ids, f"{rel_path}: unknown chunk sourceRefId"


def main() -> int:
    schema = load_json("data/schema/syllabus.schema.json")
    g1 = load_json("data/syllabus/official-group1-syllabus.json")
    g2 = load_json("data/syllabus/official-group2-syllabus.json")
    crosswalk = load_json("data/syllabus/group1-group2-crosswalk.json")
    level_map = load_json("data/curriculum/level-map.json")

    g1_papers, g1_units, g1_sections = collect_unit_ids(g1)
    g2_papers, g2_units, _ = collect_unit_ids(g2)
    g1_all_refs = g1_units | g1_sections

    # Verify Group-I scheme invariants
    assert g1["scheme"]["prelimsMarks"] == 150
    assert g1["scheme"]["mainsMeritMarks"] == 900
    assert g1["scheme"]["interviewStageListedInPdf"] is False
    assert g2["scheme"]["mainsMeritMarks"] == 600

    # Verify Crosswalk references
    level_ids = {lvl["levelId"] for lvl in level_map["levels"]}
    for mapping in crosswalk["mappings"]:
        assert mapping["curriculumLevelId"] in level_ids, f"Unknown levelId in crosswalk: {mapping['curriculumLevelId']}"
        assert mapping["group1MainsPaperId"] in g1_papers, f"Unknown G1 paper: {mapping['group1MainsPaperId']}"
        for uid in mapping["group1MainsUnitIds"]:
            assert uid in g1_all_refs, f"Unknown G1 Mains unit/section: {uid}"
        for uid in mapping["group1PrelimsUnitIds"]:
            assert uid in g1_units, f"Unknown G1 Prelims unit: {uid}"
        for align in mapping["group2Alignments"]:
            assert align["paperId"] in g2_papers, f"Unknown G2 paper: {align['paperId']}"
            for uid in align["unitIds"]:
                assert uid in g2_units, f"Unknown G2 unit: {uid}"

    # Verify Level Map unit coverage & sample files
    covered_g1_refs: set[str] = set()
    sample_files: list[str] = []
    for lvl in level_map["levels"]:
        for ref in lvl["officialUnitRefs"]:
            assert ref in g1_all_refs, f"Unknown G1 ref in level {lvl['levelId']}: {ref}"
            covered_g1_refs.add(ref)
        for lesson in lvl["lessons"]:
            assert lesson["masteryPassPercent"] == 70
            if lesson["sampleFile"]:
                sample_files.append(lesson["sampleFile"])
                validate_lesson(lesson["sampleFile"])

    missing_g1_refs = g1_all_refs - covered_g1_refs
    assert not missing_g1_refs, f"Group-I refs not covered in level-map.json: {sorted(missing_g1_refs)}"

    # Optional jsonschema check if installed
    schema_checked = False
    try:
        import jsonschema  # type: ignore

        for doc in (g1, g2, crosswalk, level_map, *[load_json(sf) for sf in sample_files]):
            jsonschema.validate(instance=doc, schema=schema)
        schema_checked = True
    except ImportError:
        schema_checked = False

    print(
        f"PASS: Group-I ({len(g1_papers)} papers, {len(g1_units)} units, {len(g1_sections)} essay sections), "
        f"Group-II ({len(g2_papers)} papers, {len(g2_units)} units), "
        f"Crosswalk ({len(crosswalk['mappings'])} mappings), "
        f"Level Map ({len(level_map['levels'])} levels, 100% G1 coverage), "
        f"Sample Lessons ({len(sample_files)} validated). "
        f"jsonschema_package_used={schema_checked}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
