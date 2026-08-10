require "fileutils"
require "minitest/autorun"
require "open3"
require "tmpdir"
require "yaml"

class IntentScriptsTest < Minitest::Test
  SCRIPT_DIR = File.expand_path("..", __dir__)
  FIXTURE = File.join(__dir__, "fixtures", "valid-plan.yaml")
  VALIDATOR = File.join(SCRIPT_DIR, "validate-plan-yaml.rb")
  RENDERER = File.join(SCRIPT_DIR, "render-plan-summary.rb")
  OVERLAP = File.join(SCRIPT_DIR, "check-plan-overlap.rb")

  def run_script(script, *arguments)
    Open3.capture3("ruby", script, *arguments)
  end

  def with_plan
    Dir.mktmpdir do |directory|
      path = File.join(directory, "plan.yaml")
      FileUtils.cp(FIXTURE, path)
      yield path
    end
  end

  def with_conflicting_plans
    Dir.mktmpdir do |root|
      first = File.join(root, ".anchor-plan", "PLAN-0001-first", "plan.yaml")
      second = File.join(root, ".anchor-plan", "PLAN-0002-second", "plan.yaml")
      first_plan = load_plan(FIXTURE)
      second_plan = Marshal.load(Marshal.dump(first_plan))
      second_plan["id"] = "PLAN-0002"
      second_plan["title"] = "Second Plan"
      second_plan["spec"]["user_stories"][0]["id"] = "US-0002-01"
      [first, second].each { |path| FileUtils.mkdir_p(File.dirname(path)) }
      write_plan(first, first_plan)
      yield first, second, second_plan
    end
  end

  def load_plan(path)
    YAML.safe_load_file(path, aliases: false)
  end

  def write_plan(path, plan)
    File.write(path, YAML.dump(plan))
  end

  def accept(plan, status = "accepted")
    plan["status"] = status
    plan["accepted_at"] = "2026-07-22T11:00:00Z"
    plan["implementation"]["decisions"] << {
      "date" => plan["accepted_at"],
      "summary" => "Human approved the Plan.",
      "source" => "human",
    }
  end

  def test_valid_plan_passes
    stdout, stderr, status = run_script(VALIDATOR, FIXTURE)
    assert status.success?, stderr
    assert_includes stdout, "valid intent Plan: PLAN-0001"
  end

  def test_rejects_malformed_and_duplicate_ids
    with_plan do |path|
      plan = load_plan(path)
      scenario = plan["spec"]["user_stories"][0]["scenarios"][0]
      scenario["edge_cases"][0]["id"] = "EDGE-9999-01"
      scenario["acceptance_criteria"] << Marshal.load(Marshal.dump(scenario["acceptance_criteria"][0]))
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "id must match EDGE-0001-NN"
      assert_includes stderr, "duplicate AC ids"
    end
  end

  def test_rejects_duplicate_list_entries
    with_plan do |path|
      plan = load_plan(path)
      plan["intent"]["scope"] << plan["intent"]["scope"][0]
      verification = plan["implementation"]["verification"]
      verification << verification[0].merge("id" => "VERIFY-0001-02")
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "intent.scope has duplicate entries"
      assert_includes stderr, "implementation.verification has duplicate commands"
    end
  end

  def test_rejects_test_case_unreferenced_by_criteria
    with_plan do |path|
      plan = load_plan(path)
      unreferenced = Marshal.load(Marshal.dump(plan["implementation"]["test_cases"][0]))
      unreferenced["id"] = "BT-0001-04"
      plan["implementation"]["test_cases"] << unreferenced
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "BT-0001-04 is not referenced by a criterion or edge case"
    end
  end

  def test_rejects_unknown_reverse_proof_link
    with_plan do |path|
      plan = load_plan(path)
      plan["implementation"]["test_cases"][0]["covers"] << "AC-0001-99"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "covers unknown criterion or edge AC-0001-99"
    end
  end

  def test_accepted_plan_requires_matching_human_decision
    with_plan do |path|
      plan = load_plan(path)
      accept(plan)
      decision = plan["implementation"]["decisions"].pop
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "human approval decision matching accepted_at"
      plan["implementation"]["decisions"] << decision
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      assert status.success?, stderr
    end
  end

  def test_accepts_each_post_draft_lifecycle_status_with_approval
    %w[accepted implementing anchoring proving reviewing done].each do |lifecycle_status|
      with_plan do |path|
        plan = load_plan(path)
        accept(plan, lifecycle_status)
        write_plan(path, plan)
        _stdout, stderr, status = run_script(VALIDATOR, path)
        assert status.success?, "#{lifecycle_status}: #{stderr}"
      end
    end
  end

  def test_post_draft_lifecycle_status_requires_approval_evidence
    with_plan do |path|
      plan = load_plan(path)
      plan["status"] = "anchoring"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "post-draft Plans require accepted_at"
      assert_includes stderr, "human approval decision matching accepted_at"
    end
  end

  def test_rejects_unknown_lifecycle_status
    with_plan do |path|
      plan = load_plan(path)
      plan["status"] = "blocked"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "status must be draft, accepted, implementing, anchoring, proving, reviewing, or done"
    end
  end

  def test_accepts_documented_alternate_enum_values
    with_plan do |path|
      plan = load_plan(path)
      plan["complexity"] = "high_risk"
      plan["intent"]["constraints"][0]["category"] = "human"
      plan["implementation"]["test_cases"][0]["proof"]["type"] = "manual"
      plan["implementation"]["test_cases"][0]["status"] = "covered"
      plan["implementation"]["verification"][0]["provenance"] = "human"
      plan["spec"]["user_stories"][0]["scenarios"][0]["edge_cases"][1]["type"] = "permission"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      assert status.success?, stderr
    end
  end

  def test_rejects_invalid_enum_values
    with_plan do |path|
      plan = load_plan(path)
      plan["complexity"] = "large"
      plan["implementation"]["test_cases"][0]["proof"]["type"] = "guess"
      plan["spec"]["user_stories"][0]["scenarios"][0]["edge_cases"][1]["type"] = "other"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "complexity must be standard or high_risk"
      assert_includes stderr, "proof type test|manual|inspection"
      assert_includes stderr, "has invalid edge type"
      assert_includes stderr, "empty, permission, limit, or boundary case"
    end
  end

  def test_covered_test_case_requires_red_evidence
    with_plan do |path|
      plan = load_plan(path)
      plan["implementation"]["test_cases"][0]["status"] = "covered"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "covered test case 1 requires red_evidence"
      plan["implementation"]["test_cases"][0]["red_evidence"] = "failed: behavior absent before implementation"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      assert status.success?, stderr
    end
  end

  def test_rejects_blank_red_evidence
    with_plan do |path|
      plan = load_plan(path)
      plan["implementation"]["test_cases"][0]["red_evidence"] = "  "
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "red_evidence must be null or a non-empty string"
    end
  end

  def test_rejects_open_questions_field
    with_plan do |path|
      plan = load_plan(path)
      plan["open_questions"] = ["pending question"]
      write_plan(path, plan)
      _stdout, stderr, status = run_script(VALIDATOR, path)
      refute status.success?
      assert_includes stderr, "open_questions is not part of intent/v1"
    end
  end

  def test_renderer_writes_and_checks_canonical_summary
    with_plan do |path|
      plan = load_plan(path)
      plan["implementation"]["test_cases"][0]["red_evidence"] = "failed: behavior absent"
      write_plan(path, plan)
      _stdout, stderr, status = run_script(RENDERER, path)
      assert status.success?, stderr
      summary = File.join(File.dirname(path), "summary.md")
      assert_includes File.read(summary), "# PLAN-0001: Valid Plan"
      assert_includes File.read(summary), "red: failed: behavior absent"
      _stdout, stderr, status = run_script(RENDERER, path, "--check")
      assert status.success?, stderr
      File.write(summary, "stale\n")
      _stdout, stderr, status = run_script(RENDERER, path, "--check")
      refute status.success?
      assert_includes stderr, "summary out of date"
    end
  end

  def test_renderer_shows_acceptance_for_post_draft_status
    with_plan do |path|
      plan = load_plan(path)
      accept(plan, "proving")
      write_plan(path, plan)
      _stdout, stderr, status = run_script(RENDERER, path)
      assert status.success?, stderr
      summary = File.read(File.join(File.dirname(path), "summary.md"))
      assert_includes summary, "**Status:** proving"
      assert_includes summary, "**Accepted:** 2026-07-22T11:00:00Z"
    end
  end

  def test_overlap_checker_includes_active_phase_statuses
    with_conflicting_plans do |first, second, second_plan|
      accept(second_plan, "proving")
      write_plan(second, second_plan)
      stdout, stderr, status = run_script(OVERLAP, first)
      refute status.success?
      assert_includes stdout, "PLAN-0002 (proving)"
      assert_includes stderr, "resolve whether to update"
    end
  end

  def test_overlap_checker_finds_draft_conflict
    with_conflicting_plans do |first, second, second_plan|
      write_plan(second, second_plan)
      stdout, stderr, status = run_script(OVERLAP, first, "--include-drafts")
      refute status.success?
      assert_includes stdout, "PLAN-0001 and PLAN-0002"
      assert_includes stderr, "resolve whether to update"
    end
  end
end
