require "yaml"
require "time"

path = ARGV.first
abort "usage: #{$PROGRAM_NAME} <plan.yaml>" unless path

begin
  plan = YAML.safe_load_file(path, permitted_classes: [Time], aliases: false)
rescue StandardError => e
  abort "invalid YAML: #{e.message}"
end

errors = []
advisories = []
add = ->(condition, message) { errors << message unless condition }
array = ->(value) { value.is_a?(Array) ? value : [] }
present = ->(value) { !value.nil? && !value.to_s.strip.empty? }
ears = ->(value) { value.to_s.match?(/\A(?:The|While|When|Where|If)\b.*\bshall\b/i) }
time = lambda do |value|
  next false unless present.call(value)
  Time.iso8601(value.to_s).utc.iso8601 == value.to_s
rescue ArgumentError
  false
end

add.call(plan.is_a?(Hash), "document must be a mapping")
plan = {} unless plan.is_a?(Hash)
add.call(plan["doc_type"] == "plan", "doc_type must be plan")
add.call(plan["schema_version"] == "intent/v1", "schema_version must be intent/v1")
plan_id = plan["id"].to_s
add.call(plan_id.match?(/\APLAN-\d{4}\z/), "id must match PLAN-XXXX")
number = plan_id[/\d{4}/]
status = plan["status"]
lifecycle_statuses = %w[draft accepted implementing anchoring proving reviewing done]
post_draft = lifecycle_statuses.drop(1).include?(status)
add.call(lifecycle_statuses.include?(status), "status must be draft, accepted, implementing, anchoring, proving, reviewing, or done")
add.call(present.call(plan["title"]), "title is required")
add.call(time.call(plan["updated_at"]), "updated_at must be UTC ISO 8601")
if post_draft
  add.call(time.call(plan["accepted_at"]), "post-draft Plans require accepted_at as UTC ISO 8601")
else
  add.call(plan["accepted_at"].nil?, "draft Plans must have accepted_at: null")
end
add.call(%w[standard high_risk].include?(plan["complexity"]), "complexity must be standard or high_risk")

intent = plan["intent"].is_a?(Hash) ? plan["intent"] : {}
%w[problem goal].each { |field| add.call(present.call(intent[field]), "intent.#{field} is required") }
%w[owner_boundary scope out_of_scope constraints].each { |field| add.call(array.call(intent[field]).any?, "intent.#{field} must not be empty") }
owner_boundary = array.call(intent["owner_boundary"])
owner_boundary.each_with_index { |entry, i| add.call(present.call(entry) && !entry.to_s.start_with?("/"), "owner_boundary #{i + 1} must be a project-relative path") }
array.call(intent["constraints"]).each_with_index do |constraint, i|
  valid = constraint.is_a?(Hash) && %w[repository human].include?(constraint["category"]) && present.call(constraint["requirement"]) && present.call(constraint["source"])
  add.call(valid, "constraint #{i + 1} requires category repository|human, requirement, and source")
end
array.call(intent["invariants"]).each_with_index { |item, i| add.call(ears.call(item), "invariant #{i + 1} must be EARS-shaped") }
%w[owner_boundary scope out_of_scope invariants].each do |field|
  duplicates = array.call(intent[field]).tally.select { |_entry, count| count > 1 }.keys
  add.call(duplicates.empty?, "intent.#{field} has duplicate entries: #{duplicates.join(', ')}")
end
array.call(intent["risks"]).each_with_index do |risk, i|
  add.call(risk.is_a?(Hash) && present.call(risk["risk"]), "risk #{i + 1} requires risk")
  add.call(ears.call(risk["response"]), "risk #{i + 1} response must be EARS-shaped") if risk.is_a?(Hash) && present.call(risk["response"])
end

spec = plan["spec"].is_a?(Hash) ? plan["spec"] : {}
stories = array.call(spec["user_stories"])
add.call(stories.any?, "spec.user_stories must not be empty")
implementation = plan["implementation"].is_a?(Hash) ? plan["implementation"] : {}
test_cases = array.call(implementation["test_cases"])
add.call(test_cases.any?, "implementation.test_cases must not be empty")

ids = Hash.new { |hash, key| hash[key] = [] }
require_id = lambda do |value, kind, label|
  ids[kind] << value
  add.call(value.to_s.match?(/\A#{kind}-#{number}-\d{2}\z/), "#{label} id must match #{kind}-#{number || 'XXXX'}-NN")
end
criteria = []
edge_types = []
check_criterion = lambda do |item, kind, label|
  item = {} unless item.is_a?(Hash)
  require_id.call(item["id"], kind, label)
  if kind == "EDGE"
    edge_types << item["type"]
    add.call(%w[error empty permission limit boundary].include?(item["type"]), "#{item['id']} has invalid edge type")
  end
  add.call(ears.call(item["requirement"]), "#{item['id']} requirement must be EARS-shaped")
  proofs = array.call(item["verified_by"])
  add.call(proofs.any?, "#{item['id']} must reference proof")
  criteria << { id: item["id"], proofs: proofs }
end

stories.each_with_index do |story, si|
  story = {} unless story.is_a?(Hash)
  require_id.call(story["id"], "US", "story #{si + 1}")
  add.call(present.call(story["title"]), "story #{si + 1} title is required")
  scenarios = array.call(story["scenarios"])
  add.call(scenarios.any?, "story #{si + 1} must have scenarios")
  scenarios.each_with_index do |scenario, bi|
    scenario = {} unless scenario.is_a?(Hash)
    require_id.call(scenario["id"], "BDD", "story #{si + 1} scenario #{bi + 1}")
    %w[given when then].each { |field| add.call(present.call(scenario[field]), "#{scenario['id']}.#{field} is required") }
    add.call(array.call(scenario["acceptance_criteria"]).any?, "#{scenario['id']} must have acceptance criteria")
    add.call(array.call(scenario["edge_cases"]).any?, "#{scenario['id']} must have edge cases")
    array.call(scenario["acceptance_criteria"]).each_with_index { |item, i| check_criterion.call(item, "AC", "#{scenario['id']} criterion #{i + 1}") }
    array.call(scenario["edge_cases"]).each_with_index { |item, i| check_criterion.call(item, "EDGE", "#{scenario['id']} edge #{i + 1}") }
  end
end

test_ids = []
covered_ids = []
test_cases.each_with_index do |test_case, i|
  test_case = {} unless test_case.is_a?(Hash)
  require_id.call(test_case["id"], "BT", "test case #{i + 1}")
  test_ids << test_case["id"]
  covers = array.call(test_case["covers"])
  covered_ids.concat(covers)
  add.call(covers.any?, "test case #{i + 1} must cover a criterion or edge case")
  proof = test_case["proof"].is_a?(Hash) ? test_case["proof"] : {}
  add.call(%w[test manual inspection].include?(proof["type"]) && present.call(proof["target"]), "test case #{i + 1} requires proof type test|manual|inspection and target")
  add.call(%w[planned covered deferred].include?(test_case["status"]), "test case #{i + 1} has invalid status")
  %w[red_evidence note].each do |field|
    value = test_case[field]
    add.call(value.nil? || present.call(value), "test case #{i + 1} #{field} must be null or a non-empty string")
  end
  add.call(present.call(test_case["red_evidence"]), "covered test case #{i + 1} requires red_evidence") if test_case["status"] == "covered" && proof["type"] == "test"
  add.call(present.call(test_case["note"]), "deferred test case #{i + 1} requires a note") if test_case["status"] == "deferred"
end

criterion_ids = criteria.map { |item| item[:id] }
criteria.each do |item|
  item[:proofs].each { |proof| add.call(test_ids.include?(proof), "#{item[:id]} references unknown proof #{proof}") }
  add.call(covered_ids.include?(item[:id]), "#{item[:id]} is not covered by a test case")
end
covered_ids.each { |covered| add.call(criterion_ids.include?(covered), "test case covers unknown criterion or edge #{covered}") }
referenced_proofs = criteria.flat_map { |item| item[:proofs] }
test_ids.each { |id| add.call(referenced_proofs.include?(id), "#{id} is not referenced by a criterion or edge case") }

verification = array.call(implementation["verification"])
add.call(verification.any?, "implementation.verification must not be empty")
verification.each_with_index do |item, i|
  item = {} unless item.is_a?(Hash)
  require_id.call(item["id"], "VERIFY", "verification #{i + 1}")
  add.call(present.call(item["command"]), "verification #{i + 1} requires command")
  add.call(%w[repository human].include?(item["provenance"]), "verification #{i + 1} provenance must be repository or human")
end
duplicate_commands = verification.map { |item| item["command"] if item.is_a?(Hash) }.compact.tally.select { |_command, count| count > 1 }.keys
add.call(duplicate_commands.empty?, "implementation.verification has duplicate commands: #{duplicate_commands.join(', ')}")

examples = array.call(spec["examples"])
add.call(examples.any? ^ present.call(spec["examples_not_applicable"]), "provide examples or one examples_not_applicable reason, not both")
examples.each_with_index do |example, i|
  valid = example.is_a?(Hash) && present.call(example["context"]) && example.key?("input") && example.key?("output")
  add.call(valid, "example #{i + 1} requires context, input, and output")
end

decisions = array.call(implementation["decisions"])
decisions.each_with_index do |decision, i|
  valid = decision.is_a?(Hash) && time.call(decision["date"]) && present.call(decision["summary"]) && decision["summary"].to_s.length <= 200 && %w[human repository agent].include?(decision["source"])
  add.call(valid, "decision #{i + 1} requires UTC date, summary <= 200 chars, and source human|repository|agent")
end
if post_draft
  accepted = decisions.any? { |decision| decision.is_a?(Hash) && decision["source"] == "human" && decision["date"].to_s == plan["accepted_at"].to_s && decision["summary"].to_s.match?(/approv|accept/i) }
  add.call(accepted, "post-draft Plans require a human approval decision matching accepted_at")
end

ids.each do |kind, values|
  duplicates = values.compact.tally.select { |_id, count| count > 1 }.keys
  add.call(duplicates.empty?, "duplicate #{kind} ids: #{duplicates.join(', ')}")
end
add.call(edge_types.include?("error"), "Plan must cover an error path")
add.call((edge_types & %w[empty permission limit boundary]).any?, "Plan must cover an empty, permission, limit, or boundary case")
add.call(!plan.key?("open_questions"), "open_questions is not part of intent/v1; resolve questions in chat before emit")
add.call((plan.keys & %w[claim lock locking]).empty?, "claim and locking fields are forbidden")

verbs = %w[refactor extract rename migrate restructure reorganize consolidate unify cleanup add remove]
first = intent["goal"].to_s.strip.downcase.split(/\s+/).reject { |token| %w[a an the].include?(token) }.first.to_s.gsub(/[^a-z]/, "")
advisories << "intent.goal leads with implementation verb #{first.inspect}; declare an observable outcome instead" if verbs.include?(first)
shared = owner_boundary.select { |entry| entry.to_s.match?(%r{(?:\A|/)(?:infra|shared)(?:/|\z)}) }
advisories << "owner_boundary includes shared paths (#{shared.join(', ')}); confirm capability ownership or split separately owned infrastructure" if shared.any?

advisories.each { |message| warn "advisory: #{message}" }
if errors.empty?
  puts "valid intent Plan: #{plan_id}"
else
  warn errors.map { |error| "- #{error}" }.join("\n")
  exit 1
end
