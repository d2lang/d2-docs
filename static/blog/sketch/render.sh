cd $(git rev-parse --show-toplevel)

d2 --omit-version -l elk --pad 20 --sketch ./static/blog/sketch/main.d2 ./static/blog/sketch/main.svg

d2 --omit-version --pad 20 --sketch ./static/blog/sketch/animated.d2 ./static/blog/sketch/animated.svg
