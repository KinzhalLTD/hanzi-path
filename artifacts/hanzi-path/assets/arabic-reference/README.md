# Arabic-path artwork

The 16 PNG illustrations match the publisher's `3_arabic_course_icons` export
byte for byte. The preparation step embeds them as offline data URLs for Arabic
lesson shortcuts, culture chapters and game covers. Named aliases map the
existing content keys to the same images; no course IDs are changed.

The matching book, replay, user, settings, speaker, check, lock and star SVG
geometry from the publisher's `2_ui_icons/svg` export is used by
`scripts/arabic-views.js`. It inherits semantic state colours so success and
disabled states remain distinguishable. Directional arrows remain separate
and retain their RTL mirroring.

The Chinese HSK photos, Chinese game covers, app icon and splash artwork were
not substituted into Arabic teaching material. Existing credited Arabic
photographs are retained. The ZIP contains no replacement Arabic course data.
