cmake_minimum_required(VERSION 3.20)
project(blood_and_laurel_allegro_sprite_lab LANGUAGES CXX)
find_package(PkgConfig REQUIRED)
pkg_check_modules(ALLEGRO REQUIRED IMPORTED_TARGET
    allegro-5
    allegro_image-5
    allegro_primitives-5
    allegro_font-5
)
add_executable(allegro_sprite_lab src/main.cpp)
target_compile_features(allegro_sprite_lab PRIVATE cxx_std_17)
target_link_libraries(allegro_sprite_lab PRIVATE PkgConfig::ALLEGRO)
if(MSVC)
    target_compile_options(allegro_sprite_lab PRIVATE /W4 /permissive-)
else()
    target_compile_options(allegro_sprite_lab PRIVATE -Wall -Wextra -Wpedantic)
endif()
