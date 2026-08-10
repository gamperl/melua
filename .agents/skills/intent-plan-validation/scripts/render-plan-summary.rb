require "yaml"

path = ARGV.first
check = ARGV.include?("--check")
abort "usage: #{$PROGRAM_NAME} <plan.yaml> [--check]" unless path

begin
  plan = YAML.safe_load_file(path, permitted_classes: [Time], aliases: false)
rescue StandardError => e
  abort "invalid YAML: #{e.message}"
end
abort "document must be a mapping" unless plan.is_a?(Hash)

array = ->(value) { value.is_a?(Array) ? value : [] }
present = ->(value) { !value.nil? && !value.to_s.strip.empty? }
lines = ["# #{plan['id']}: #{plan['title']}", "", "**Status:** #{plan['status']}", "**Complexity:** #{plan['complexity']}", "**Updated:** #{plan['updated_at']}"]
lines << "**Accepted:** #{plan['accepted_at']}" if present.call(plan["accepted_at"])
intent = plan["intent"].is_a?(Hash) ? plan["intent"] : {}
outcome = present.call(intent["outcome"]) ? intent["outcome"].to_s.strip : intent["goal"].to_s.strip.split(/(?<=[.!?])\s/, 2).first
lines.concat(["", "> **TL;DR.** #{outcome}"]) if present.call(outcome)
lines.concat(["", "## Outcome", "", "**Problem:** #{intent['problem']}", "", "**Goal:** #{intent['goal']}"])
lines.concat(["", "**Outcome:** #{intent['outcome']}"]) if present.call(intent["outcome"])
lines.concat(["", "## Scope", "", "### Included", ""])
array.call(intent["scope"]).each { |item| lines << "- #{item}" }
lines.concat(["", "### Non-goals", ""])
array.call(intent["out_of_scope"]).each { |item| lines << "- #{item}" }
lines.concat(["", "### Owner boundary", ""])
array.call(intent["owner_boundary"]).each { |item| lines << "- `#{item}`" }
constraints = array.call(intent["constraints"])
invariants = array.call(intent["invariants"])
if constraints.any? || invariants.any?
  lines.concat(["", "## Constraints and invariants", ""])
  constraints.each { |item| lines << "- **#{item['category']} — #{item['source']}:** #{item['requirement']}" }
  invariants.each { |item| lines << "- **Invariant:** #{item}" }
end
risks = array.call(intent["risks"])
if risks.any?
  lines.concat(["", "## Risks and responses", ""])
  risks.each do |item|
    lines << "- **Risk:** #{item['risk']}"
    lines << "  - **Response:** #{item['response']}" if present.call(item["response"])
  end
end
spec = plan["spec"].is_a?(Hash) ? plan["spec"] : {}
lines.concat(["", "## User stories and behavior"])
array.call(spec["user_stories"]).each do |story|
  lines.concat(["", "### #{story['id']}: #{story['title']}"])
  array.call(story["scenarios"]).each do |scenario|
    lines.concat(["", "#### #{scenario['id']}", "", "- **Given:** #{scenario['given']}", "- **When:** #{scenario['when']}", "- **Then:** #{scenario['then']}", "- **Acceptance criteria and proof:**"])
    array.call(scenario["acceptance_criteria"]).each { |item| lines << "  - #{item['id']} — #{item['requirement']} → #{array.call(item['verified_by']).join(', ')}" }
    lines << "- **Edge and failure cases:**"
    array.call(scenario["edge_cases"]).each { |item| lines << "  - #{item['id']} (`#{item['type']}`) — #{item['requirement']} → #{array.call(item['verified_by']).join(', ')}" }
  end
end
examples = array.call(spec["examples"])
lines.concat(["", "## Canonical examples", ""])
if examples.any?
  examples.each_with_index do |item, i|
    lines << "### Example #{i + 1}: #{item['context']}"
    lines << ""
    lines << "- **Input:** #{item['input'].inspect}"
    lines << "- **Output:** #{item['output'].inspect}"
  end
elsif present.call(spec["examples_not_applicable"])
  lines << "Examples are not applicable: #{spec['examples_not_applicable']}"
end
implementation = plan["implementation"].is_a?(Hash) ? plan["implementation"] : {}
lines.concat(["", "## Proof plan", ""])
array.call(implementation["test_cases"]).each do |item|
  proof = item["proof"].is_a?(Hash) ? item["proof"] : {}
  line = "- **#{item['id']}** (`#{item['status']}`): #{proof['type']} — #{proof['target']}; covers #{array.call(item['covers']).join(', ')}"
  line += "; red: #{item['red_evidence']}" if present.call(item["red_evidence"])
  line += "; note: #{item['note']}" if present.call(item["note"])
  lines << line
end
array.call(implementation["verification"]).each { |item| lines << "- **#{item['id']}** (`#{item['provenance']}`): `#{item['command']}`" }
decisions = array.call(implementation["decisions"])
if decisions.any?
  lines.concat(["", "## Decisions", ""])
  decisions.each { |item| lines << "- **#{item['date']} (#{item['source']}):** #{item['summary']}" }
end
content = lines.join("\n") + "\n"
summary_path = File.join(File.dirname(File.expand_path(path)), "summary.md")
if check
  abort "summary out of date: #{summary_path}" unless File.file?(summary_path) && File.read(summary_path) == content
  puts "summary current: #{summary_path}"
else
  File.write(summary_path, content)
  puts "rendered summary: #{summary_path}"
end
