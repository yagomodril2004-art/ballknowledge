set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
for f in players player_appearances matches goals; do
curl -fsSL "https://raw.githubusercontent.com/jfjelstul/worldcup/35a8667f518b07469182ae16d35574dd0e7a00fb/data-csv/$f.csv" -o "$dir/$f.csv"
done
python tools/data.py "$dir"
