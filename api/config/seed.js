const prisma = require("./db");

async function seedLanguages() {
  try {
    console.log("Starting language seed...");

    const languages = [
      {
        code: "en",
        name: "English",
        nativeName: "English",
        direction: "ltr",
        isActive: true,
        isDefault: true,
      },
      {
        code: "ur",
        name: "Urdu",
        nativeName: "اردو",
        direction: "rtl",
        isActive: true,
        isDefault: false,
      },
      {
        code: "hi",
        name: "Hindi",
        nativeName: "हिन्दी",
        direction: "ltr",
        isActive: true,
        isDefault: false,
      },
      {
        code: "ar",
        name: "Arabic",
        nativeName: "العربية",
        direction: "rtl",
        isActive: true,
        isDefault: false,
      },
      {
        code: "tr",
        name: "Turkish",
        nativeName: "Türkçe",
        direction: "ltr",
        isActive: true,
        isDefault: false,
      },
      {
        code: "de",
        name: "German",
        nativeName: "Deutsch",
        direction: "ltr",
        isActive: true,
        isDefault: false,
      },
    ];

    // Use upsert to avoid duplicates
    for (const lang of languages) {
      await prisma.language.upsert({
        where: { code: lang.code },
        update: lang,
        create: lang,
      });
      console.log(`✓ Seeded language: ${lang.name} (${lang.code})`);
    }

    console.log("Language seed completed successfully!");
  } catch (error) {
    console.error("Error seeding languages:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedLanguages().catch((error) => {
  console.error(error);
  process.exit(1);
});
