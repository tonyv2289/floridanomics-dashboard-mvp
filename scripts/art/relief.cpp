// Offline locator artwork. Heights are decorative, never economic values.
// Read the Census polygons in src/counties/boundaries.ts via relief.ts.
// Coordinates stay in the same projection as the interactive maps.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <set>
#include <string>
#include <vector>

namespace {
constexpr int scale = 3;
constexpr int size = 480 * scale;
constexpr int depth = 8 * scale, lift = 6 * scale, bevel = 5;
int land[size][size]{};
std::uint8_t rgba[size][size][4]{};

struct Color {
    double r, g, b;
    Color operator+(Color c) const { return {r+c.r, g+c.g, b+c.b}; }
    Color operator*(double k) const { return {r*k, g*k, b*k}; }
};

void paint(int x, int y, Color c) {
    auto &p = rgba[y][x];
    p[0] = std::clamp(c.r, 0., 255.);
    p[1] = std::clamp(c.g, 0., 255.);
    p[2] = std::clamp(c.b, 0., 255.);
    p[3] = 255;
}

// Even-odd fill supports islands and holes. Reserve space for the bevel,
// raised faces, and side walls before indexing the raster.
bool ring(int fips, int count) {
    if (count < 3 || count > 100000) return false;
    std::vector<double> x(count), y(count);
    int top = size, bottom = 0;
    for (int i = 0; i < count; ++i) {
        if (!(std::cin >> x[i] >> y[i])) return false;
        x[i] *= scale;
        y[i] *= scale;
        if (!(x[i] > bevel && x[i] < size-bevel && y[i] > lift && y[i] < size-depth)) return false;
        top = std::min(top, int(y[i]));
        bottom = std::max(bottom, int(y[i]));
    }
    std::vector<double> cuts;
    for (int j = top; j <= bottom; ++j) {
        cuts.clear();
        for (int a = 0, b = count-1; a < count; b = a++) {
            if ((y[a] > j) != (y[b] > j))
                cuts.push_back(x[a] + (j-y[a]) * (x[b]-x[a]) / (y[b]-y[a]));
        }
        std::sort(cuts.begin(), cuts.end());
        if (cuts.size() % 2) return false;
        for (size_t a = 1; a < cuts.size(); a += 2)
            for (int i = std::ceil(cuts[a-1]); i < cuts[a]; ++i)
                land[j][i] = land[j][i] == fips ? 0 : fips;
    }
    return true;
}

double sq(double v) { return v*v; }

Color enamel(int i, int j, bool active) {
    double x = double(i)/scale, y = double(j)/scale;
    double gloss = std::exp(-sq((x+y*.66-402)/94))
        + .5*std::exp(-sq((x-398)/94)-sq((y-356)/94))
        + .65*std::exp(-sq((x-80)/110)-sq((y-31)/110));
    Color c = active ? Color{255,117,30} + Color{0,62,50} * (.32 + .5*gloss)
                     : Color{14,46,79} + Color{20,54,76} * gloss;
    int nearest = 100, dx = 0, dy = 0;
    bool coast = false;
    for (int a = -bevel; a <= bevel; ++a) {
        for (int b = -bevel; b <= bevel; ++b) {
            if (land[j+a][i+b] == land[j][i]) continue;
            int d = a*a + b*b;
            if (d < nearest) {
                nearest = d;
                dx = -b;
                dy = -a;
                coast = !land[j+a][i+b];
            }
        }
    }
    double distance = std::sqrt(nearest);
    double width = (coast || active ? 1.6 : .94) * scale;
    if (distance <= width) {
        double light = (dx*.46 + dy*.89) / distance;
        double rim = (.17 + .48*std::max(0.,light)) * (1. - distance/width*.55);
        if (distance <= .5*scale && coast) rim += .28;
        if (!coast && !active) rim *= .85;
        c = c*(1-rim) + (active ? Color{255,240,182} : Color{178,226,255})*rim;
        if (light < 0 && distance > .45*scale) c = c*(1+.25*light);
    }
    return c;
}

void render(const std::set<int>& selected, bool active) {
    int offset = active ? lift : 0;
    for (int j = size-1; j >= 0; --j) {
        for (int i = 0; i < size; ++i) {
            int fips = land[j][i];
            if (!fips || bool(selected.count(fips)) != active) continue;
            if (!land[j+1][i] || (active && !selected.count(land[j+1][i]))) {
                double t = .48 + .27*std::sin((.029*i+.013*j)/scale) + .13*std::cos(.12*i/scale);
                for (int a = depth; a > 0; --a) {
                    double v = double(a)/depth;
                    double s = .45 + .38*t + .22*std::cos(v*6.28) + .73*std::exp(-sq((v-.79)/.047));
                    paint(i, j+a-offset, (active ? Color{197,70,21} : Color{26,78,118})*s);
                }
            }
            paint(i, j-offset, enamel(i, j, active));
        }
    }
}
} // namespace

int main(int argc, char** argv) {
    std::set<int> selected, seen;
    for (int i = 1; i < argc; ++i) selected.insert(std::stoi(argv[i]));
    int fips, count;
    while (std::cin >> fips >> count) {
        if (!ring(fips, count)) return 1;
        seen.insert(fips);
    }
    if (!std::cin.eof() || seen.size() != 67 ||
        !std::includes(seen.begin(), seen.end(), selected.begin(), selected.end())) return 1;
    render(selected, false);
    if (!selected.empty()) render(selected, true);
    std::cout.write(reinterpret_cast<const char*>(rgba), sizeof(rgba));
    return std::cout ? 0 : 1;
}
