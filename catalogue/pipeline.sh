#!/bin/sh
# Rebuild the whole catalogue. usage: ./pipeline.sh <cache_dir>   (resumes where it stopped)
set -e
cd "$(dirname "$0")"
python3 collect.py "$1"
python3 candidates.py "$1"
python3 years.py "$1" deezer
python3 years.py "$1"
python3 build.py "$1"
rm -f "$1/tracks_6_styles.json"   # genres.py will make a new copy
# Genres collected separately (same steps, same cache), then each track is sorted into a single genre
mkdir -p "$1/genres"; for f in http bb.json top2000.txt fr_no1.json wikidata.json; do ln -sfn "../$f" "$1/genres/$f"; done
python3 collect.py "$1/genres" blues jazz metal reggae latino folk
python3 candidates.py "$1/genres"
python3 years.py "$1/genres" deezer
python3 years.py "$1/genres"
python3 build.py "$1/genres" "$1/genres/tracks.json"
python3 genres.py "$1" albums
python3 genres.py "$1"
# Films and series: list, music, then images (check the contact sheets and write the choices in lists/film_images.txt before "finish")
python3 films.py "$1"
python3 film_music.py "$1"
python3 film_build.py "$1"
python3 film_images.py "$1" tmdb   # needs a TMDB token in tmdb.txt
python3 film_images.py "$1" sheets
python3 film_images.py "$1" finish
# Video clips (ffmpeg required): Apple's public trailers, from which 30 seconds with no title or name on screen are picked
python3 film_videos.py "$1" search
swiftc -O read_text.swift -o "$1/read_text"
python3 film_videos.py "$1" analyze
python3 film_videos.py "$1" finish
# Levels: success at release and popularity today, forgotten hits, then ranking of the whole catalogue (always last)
python3 levels_sources.py "$1"
python3 hits.py "$1"
python3 levels.py "$1"
# Title of every film and series in the game's languages
python3 film_titles.py "$1"
