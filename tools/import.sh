set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
for f in players player_appearances matches goals managers; do
curl -fsSL "https://raw.githubusercontent.com/jfjelstul/worldcup/master/data-csv/$f.csv" -o "$dir/$f.csv"
done
curl -fsSL https://codeload.github.com/openfootball/clubs/zip/refs/heads/master -o "$dir/c.zip"
unzip -q "$dir/c.zip" -d "$dir"
python tools/data.py "$dir"
