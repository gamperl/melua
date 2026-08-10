require "pathname"
require "yaml"

focus_path = ARGV.find { |arg| !arg.start_with?("--") }
include_drafts = ARGV.include?("--include-drafts")
abort "usage: #{$PROGRAM_NAME} <plan.yaml|Plan-directory> [--include-drafts]" unless focus_path
focus_path = File.join(focus_path, "plan.yaml") if File.directory?(focus_path)
focus_path = File.expand_path(focus_path)
abort "missing plan: #{focus_path}" unless File.file?(focus_path)

repo_root = Pathname.new(focus_path).ascend.find { |path| File.directory?(path.join(".anchor-plan")) }
abort "cannot locate .anchor-plan ancestor for #{focus_path}" unless repo_root
planning_root = repo_root.join(".anchor-plan")
load_plan = lambda do |path|
  document = YAML.safe_load_file(path, permitted_classes: [Time], aliases: false)
  abort "invalid Plan mapping: #{path}" unless document.is_a?(Hash)
  boundary = document.dig("intent", "owner_boundary")
  boundary = [] unless boundary.is_a?(Array)
  {
    id: document["id"],
    title: document["title"],
    status: document["status"],
    path: File.expand_path(path),
    boundary: boundary.filter_map { |item| item.to_s.sub(%r{\A\./}, "").strip unless item.to_s.strip.empty? }.uniq,
  }
rescue Psych::SyntaxError => e
  abort "invalid YAML #{path}: #{e.message}"
end
focus = load_plan.call(focus_path)
statuses = %w[accepted implementing anchoring proving reviewing]
statuses.unshift("draft") if include_drafts
others = Dir.glob(planning_root.join("PLAN-*", "plan.yaml")).reject { |path| File.expand_path(path) == focus_path }.map { |path| load_plan.call(path) }.select { |plan| statuses.include?(plan[:status]) }
conflicts = others.filter_map do |other|
  overlap = focus[:boundary] & other[:boundary]
  [other, overlap] if overlap.any?
end
if conflicts.empty?
  puts "no owner-boundary overlap: #{focus[:id]}"
  exit 0
end
conflicts.each do |other, overlap|
  puts "overlap: #{focus[:id]} and #{other[:id]} (#{other[:status]})"
  puts "  #{other[:title]}"
  overlap.sort.each { |path| puts "  - #{path}" }
end
warn "resolve whether to update the existing Plan, split separately owned infrastructure, or obtain human direction"
exit 1
