#include <allegro5/allegro.h>
#include <allegro5/allegro_font.h>
#include <allegro5/allegro_image.h>
#include <allegro5/allegro_primitives.h>

#include <algorithm>
#include <cstdint>
#include <filesystem>
#include <iostream>
#include <set>
#include <string>

namespace {
struct ImageStats {
    int width = 0;
    int height = 0;
    int frames_x = 0;
    int frames_y = 0;
    std::size_t palette_size = 0;
    std::uint64_t opaque_pixels = 0;
    std::uint64_t transparent_pixels = 0;
};

bool inspect_bitmap(ALLEGRO_BITMAP* bitmap, int frame_width, int frame_height, ImageStats& stats) {
    if (!bitmap || frame_width <= 0 || frame_height <= 0) {
        std::cerr << "Invalid bitmap or frame dimensions.\n";
        return false;
    }
    stats.width = al_get_bitmap_width(bitmap);
    stats.height = al_get_bitmap_height(bitmap);
    if (stats.width <= 0 || stats.height <= 0 ||
        stats.width % frame_width != 0 || stats.height % frame_height != 0) {
        std::cerr << "Atlas dimensions " << stats.width << "x" << stats.height
                  << " are not divisible by frame size "
                  << frame_width << "x" << frame_height << ".\n";
        return false;
    }
    stats.frames_x = stats.width / frame_width;
    stats.frames_y = stats.height / frame_height;
    std::set<std::uint32_t> palette;
    for (int y = 0; y < stats.height; ++y) {
        for (int x = 0; x < stats.width; ++x) {
            const ALLEGRO_COLOR color = al_get_pixel(bitmap, x, y);
            unsigned char r = 0, g = 0, b = 0, a = 0;
            al_unmap_rgba(color, &r, &g, &b, &a);
            const std::uint32_t packed =
                (static_cast<std::uint32_t>(r) << 24) |
                (static_cast<std::uint32_t>(g) << 16) |
                (static_cast<std::uint32_t>(b) << 8) |
                static_cast<std::uint32_t>(a);
            palette.insert(packed);
            if (a == 0) ++stats.transparent_pixels;
            else ++stats.opaque_pixels;
        }
    }
    stats.palette_size = palette.size();
    return true;
}

bool inspect_file(const std::string& path, int frame_width, int frame_height, ImageStats& stats) {
    ALLEGRO_BITMAP* bitmap = al_load_bitmap(path.c_str());
    if (!bitmap) {
        std::cerr << "Allegro could not load image: " << path << "\n";
        return false;
    }
    const bool ok = inspect_bitmap(bitmap, frame_width, frame_height, stats);
    al_destroy_bitmap(bitmap);
    return ok;
}

void print_stats(const std::string& path, int frame_width, int frame_height, const ImageStats& stats) {
    std::cout << "ALLEGRO PIXEL ATLAS CHECK: PASS\n"
              << "File: " << path << "\n"
              << "Atlas: " << stats.width << "x" << stats.height << "\n"
              << "Frame: " << frame_width << "x" << frame_height << "\n"
              << "Grid: " << stats.frames_x << " x " << stats.frames_y
              << " (" << stats.frames_x * stats.frames_y << " frames)\n"
              << "Distinct RGBA colours: " << stats.palette_size << "\n"
              << "Opaque pixels: " << stats.opaque_pixels << "\n"
              << "Transparent pixels: " << stats.transparent_pixels << "\n";
}

int run_self_test() {
    const std::string path = (std::filesystem::temp_directory_path() / "blood_laurel_allegro_test.png").string();
    al_set_new_bitmap_flags(ALLEGRO_MEMORY_BITMAP);
    ALLEGRO_BITMAP* bitmap = al_create_bitmap(64, 40);
    if (!bitmap) {
        std::cerr << "Could not allocate the Allegro self-test bitmap.\n";
        return 1;
    }
    al_set_target_bitmap(bitmap);
    al_clear_to_color(al_map_rgba(0, 0, 0, 0));
    for (int y = 4; y < 36; ++y) {
        for (int x = 4; x < 28; ++x) al_put_pixel(x, y, al_map_rgba(180, 90, 48, 255));
        for (int x = 36; x < 60; ++x) al_put_pixel(x, y, al_map_rgba(80, 110, 90, 255));
    }
    if (!al_save_bitmap(path.c_str(), bitmap)) {
        std::cerr << "Could not save the Allegro self-test PNG.\n";
        al_destroy_bitmap(bitmap);
        return 1;
    }
    al_destroy_bitmap(bitmap);
    ImageStats stats;
    const bool ok = inspect_file(path, 32, 40, stats);
    std::error_code ignored;
    std::filesystem::remove(path, ignored);
    if (!ok || stats.frames_x != 2 || stats.frames_y != 1 ||
        stats.opaque_pixels == 0 || stats.transparent_pixels == 0) {
        std::cerr << "Allegro self-test failed its image/alpha/grid checks.\n";
        return 1;
    }
    print_stats("<generated self-test>", 32, 40, stats);
    return 0;
}

int run_preview(const std::string& path, int frame_width, int frame_height) {
    ALLEGRO_BITMAP* bitmap = al_load_bitmap(path.c_str());
    if (!bitmap) {
        std::cerr << "Allegro could not load image: " << path << "\n";
        return 1;
    }
    const int image_width = al_get_bitmap_width(bitmap);
    const int image_height = al_get_bitmap_height(bitmap);
    const int display_width = image_width * 4 + 48;
    const int display_height = image_height * 4 + 80;
    ALLEGRO_DISPLAY* display = al_create_display(display_width, display_height);
    if (!display) {
        std::cerr << "Could not create the Allegro preview window.\n";
        al_destroy_bitmap(bitmap);
        return 1;
    }
    al_set_window_title(display, "Blood & Laurel - Allegro Pixel Atlas Lab");
    al_init_primitives_addon();
    al_init_font_addon();
    ALLEGRO_FONT* font = al_create_builtin_font();
    ALLEGRO_EVENT_QUEUE* queue = al_create_event_queue();
    ALLEGRO_TIMER* timer = al_create_timer(1.0 / 60.0);
    al_register_event_source(queue, al_get_display_event_source(display));
    al_register_event_source(queue, al_get_keyboard_event_source());
    al_register_event_source(queue, al_get_timer_event_source(timer));
    al_start_timer(timer);

    bool running = true;
    int zoom = 4;
    while (running) {
        ALLEGRO_EVENT event;
        al_wait_for_event(queue, &event);
        if (event.type == ALLEGRO_EVENT_DISPLAY_CLOSE) running = false;
        else if (event.type == ALLEGRO_EVENT_KEY_DOWN) {
            if (event.keyboard.keycode == ALLEGRO_KEY_ESCAPE) running = false;
            if (event.keyboard.keycode == ALLEGRO_KEY_EQUALS || event.keyboard.keycode == ALLEGRO_KEY_PLUS)
                zoom = std::min(12, zoom + 1);
            if (event.keyboard.keycode == ALLEGRO_KEY_MINUS) zoom = std::max(1, zoom - 1);
        } else if (event.type == ALLEGRO_EVENT_TIMER) {
            al_clear_to_color(al_map_rgb(28, 25, 22));
            const float draw_w = static_cast<float>(image_width * zoom);
            const float draw_h = static_cast<float>(image_height * zoom);
            al_draw_scaled_bitmap(bitmap, 0, 0, image_width, image_height, 24, 48, draw_w, draw_h, 0);
            const int cols = image_width / frame_width;
            const int rows = image_height / frame_height;
            for (int y = 0; y < rows; ++y) {
                for (int x = 0; x < cols; ++x) {
                    const float left = 24.0f + static_cast<float>(x * frame_width * zoom);
                    const float top = 48.0f + static_cast<float>(y * frame_height * zoom);
                    al_draw_rectangle(left, top, left + frame_width * zoom, top + frame_height * zoom,
                                      al_map_rgba(220, 185, 120, 140), 1.0f);
                }
            }
            if (font) al_draw_text(font, al_map_rgb(234, 215, 182), 24, 14, 0,
                                   "ESC close  |  +/- zoom  |  pixel atlas preview");
            al_flip_display();
        }
    }
    if (font) al_destroy_font(font);
    al_destroy_timer(timer);
    al_destroy_event_queue(queue);
    al_destroy_display(display);
    al_destroy_bitmap(bitmap);
    return 0;
}
} // namespace

int main(int argc, char** argv) {
    if (!al_init()) {
        std::cerr << "Allegro system initialization failed.\n";
        return 1;
    }
    if (!al_init_image_addon()) {
        std::cerr << "Allegro image I/O addon initialization failed.\n";
        return 1;
    }
    if (argc == 2 && std::string(argv[1]) == "--self-test") return run_self_test();
    if (argc == 5 && std::string(argv[1]) == "--check") {
        const std::string path = argv[2];
        const int frame_width = std::stoi(argv[3]);
        const int frame_height = std::stoi(argv[4]);
        ImageStats stats;
        if (!inspect_file(path, frame_width, frame_height, stats)) return 2;
        print_stats(path, frame_width, frame_height, stats);
        return 0;
    }
    if (argc == 5 && std::string(argv[1]) == "--preview")
        return run_preview(argv[2], std::stoi(argv[3]), std::stoi(argv[4]));

    std::cout << "Blood & Laurel Allegro Pixel Atlas Lab\n"
              << "  --check <image.png> <frame-width> <frame-height>\n"
              << "  --preview <image.png> <frame-width> <frame-height>\n"
              << "  --self-test\n";
    return 0;
}
