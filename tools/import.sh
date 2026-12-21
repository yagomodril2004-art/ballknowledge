set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
for f in players player_appearances matches goals; do
curl -fsSL "https://raw.githubusercontent.com/jfjelstul/worldcup/master/data-csv/$f.csv" -o "$dir/$f.csv"
done
python tools/data.py "$dir"
