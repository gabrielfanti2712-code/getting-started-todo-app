#!/bin/sh
# Génère du trafic en continu (macOS, Linux, Git Bash). Arrêt : Ctrl+C
base=http://localhost:3000/api/items
json='Content-Type: application/json'
while true; do
  id=$(curl -s -XPOST $base -H "$json" -d '{"name":"test"}' | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
  [ -n "$id" ] && curl -s -o /dev/null -XPUT $base/$id -H "$json" -d '{"name":"test","completed":true}'
  curl -s -o /dev/null -w '%{http_code}\n' $base
  [ -n "$id" ] && curl -s -o /dev/null -XDELETE $base/$id
  sleep 0.5
done
