import { prisma } from "./lib/prisma.js";


async function main() {
  console.log('🌱 Début du seeding général...');

  const adminUser = await prisma.user.upsert({
    where: { email: 'chef@gourmet.com' },
    update: {},
    create: {
      name: 'Chef Gourmet',
      email: 'chef@gourmet.com',
      password: 'superpasswordsecure123',
      role: 'ADMIN',
    },
  });

  const dietsData = [
    { name: 'Sans Gluten' },
    { name: 'Végétarien' },
    { name: 'Vegan' },
    { name: 'Omnivore' },
    { name: 'Pescétarien' },
    { name: 'Flexitarien' },
    { name: 'Cétogène' },
    { name: 'Sans Lactose' },
  ];

  for (const diet of dietsData) {
    const existingDiet = await prisma.diet.findFirst({ where: { name: diet.name } });
    if (!existingDiet) {
      await prisma.diet.create({ data: diet });
    }
  }

  const allDiets = await prisma.diet.findMany();
  const getDietId = (name: string): number => {
    const diet = allDiets.find((d) => d.name === name);
    return diet ? diet.id : allDiets[0].id;
  };

  // 3. Liste des 20 recettes avec leurs images dédiées
  const recipesData = [
    // --- OMNIVORE ---
    {
      name: 'Poulet Rôti du Dimanche',
      dietId: getDietId('Omnivore'),
      description: 'Un classique indémodable avec une peau croustillante et des herbes.',
      ingredients: ['1 poulet entier', '4 gousses d’ail', 'Thym frais', 'Beurre', 'Sel et poivre'],
      steps: ['Préchauffer le four à 200°C.', 'Masser le poulet avec le beurre et les herbes.', 'Enfourner pour 1h15.'],
      image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=800',
    },
    {
      name: 'Spaghetti Bolognaise Traditionnelle',
      dietId: getDietId('Omnivore'),
      description: 'Sauce mijotée pendant des heures pour un maximum de saveurs.',
      ingredients: ['Spaghetti', 'Bœuf haché', 'Sauce tomate', 'Oignons', 'Carottes', 'Vin rouge'],
      steps: ['Faire revenir les légumes.', 'Ajouter la viande puis le vin.', 'Ajouter la tomate et mijoter 2h.'],
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800',
    },
    {
      name: 'Burger Maison Classic',
      dietId: getDietId('Omnivore'),
      description: 'Le vrai goût du burger avec du cheddar affiné.',
      ingredients: ['Pain burger', 'Steak haché de bœuf', 'Cheddar', 'Laitue', 'Tomate'],
      steps: ['Toaster les pains.', 'Cuire le steak et fondre le fromage.', 'Assembler le tout.'],
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800',
    },

    // --- VÉGETTARIEN ---
    {
      name: 'Gratin de Courgettes au Chèvre',
      dietId: getDietId('Végétarien'),
      description: 'Un gratin fondant et légèrement doré.',
      ingredients: ['Courgettes', 'Bûche de chèvre', 'Crème fraîche', 'Œufs', 'Muscade'],
      steps: ['Couper les courgettes.', 'Mélanger œufs et crème.', 'Disposer le chèvre et enfourner 35 min.'],
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800',
    },
    {
      name: 'Risotto aux Champignons et Parmesan',
      dietId: getDietId('Végétarien'),
      description: 'Un risotto crémeux aux champignons de Paris et cèpes.',
      ingredients: ['Riz Arborio', 'Champignons', 'Bouillon de légumes', 'Parmesan', 'Beurre'],
      steps: ['Nacrer le riz.', 'Ajouter le bouillon louche par louche.', 'Lier au parmesan et au beurre.'],
      image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?q=80&w=800',
    },
    {
      name: 'Shakshuka aux Œufs',
      dietId: getDietId('Végétarien'),
      description: 'Des œufs pochés dans une sauce tomate épicée et fondante.',
      ingredients: ['Œufs', 'Tomates concassées', 'Poivrons', 'Oignons', 'Cumin'],
      steps: ['Cuire les poivrons et oignons.', 'Ajouter les tomates et épices.', 'Casser les œufs et couvrir.'],
      image: 'https://images.unsplash.com/photo-1590412200988-a436bb705300?q=80&w=800',
    },

    // --- VEGAN ---
    {
      name: 'Curry de Pois Chiches au Lait de Coco',
      dietId: getDietId('Vegan'),
      description: 'Un plat réconfortant et riche en protéines végétales.',
      ingredients: ['Pois chiches', 'Lait de coco', 'Épinards frais', 'Curry', 'Tomates'],
      steps: ['Torréfier les épices.', 'Ajouter les pois chiches et le lait de coco.', 'Laisser mijoter 20 min.'],
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800',
    },
    {
      name: 'Dahl de Lentilles Corail',
      dietId: getDietId('Vegan'),
      description: 'La recette indienne traditionnelle rapide et saine.',
      ingredients: ['Lentilles corail', 'Tomates pelées', 'Gingembre', 'Ail', 'Curcuma'],
      steps: ['Rincer les lentilles.', 'Faire sauter ail et gingembre.', 'Cuire le tout avec de l’eau 15 min.'],
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=800',
    },
    {
      name: 'Tacos de Patates Douces et Haricots Noirs',
      dietId: getDietId('Vegan'),
      description: 'Des tacos colorés et pleins de peps.',
      ingredients: ['Tortillas de maïs', 'Patates douces', 'Haricots noirs', 'Avocat'],
      steps: ['Rôtir les patates douces.', 'Chauffer les haricots noirs.', 'Garnir les tortillas.'],
      image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?q=80&w=800',
    },

    // --- SANS GLUTEN ---
    {
      name: 'Galette de Sarrasin Complète',
      dietId: getDietId('Sans Gluten'),
      description: 'La traditionnelle crêpe bretonne naturellement sans gluten.',
      ingredients: ['Farine de sarrasin', 'Œuf', 'Jambon', 'Fromage râpé', 'Eau'],
      steps: ['Préparer la pâte.', 'Cuire la galette à la poêle.', 'Ajouter la garniture au centre.'],
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800',
    },
    {
      name: 'Pad Thaï aux Crevettes',
      dietId: getDietId('Sans Gluten'),
      description: 'Nouilles de riz sautées aux saveurs thaïlandaises.',
      ingredients: ['Nouilles de riz', 'Crevettes', 'Tofu', 'Sauce tamari (sans gluten)', 'Cacahuètes'],
      steps: ['Cuire les nouilles.', 'Sauter le tofu et les crevettes.', 'Mélanger avec la sauce et les cacahuètes.'],
      image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?q=80&w=800',
    },

    // --- SANS LACTOSE ---
    {
      name: 'Mousse au Chocolat à l’Aquafaba',
      dietId: getDietId('Sans Lactose'),
      description: 'Une mousse aérienne magique sans aucun produit laitier.',
      ingredients: ['Chocolat noir 70%', 'Jus de pois chiches', 'Sucre glace'],
      steps: ['Fondre le chocolat.', 'Monter le jus de pois chiche en neige.', 'Mélanger délicatement.'],
      image: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?q=80&w=800',
    },
    {
      name: 'Wok de Bœuf aux Brocolis',
      dietId: getDietId('Sans Lactose'),
      description: 'Un sauté asiatique rapide et savoureux.',
      ingredients: ['Émincé de bœuf', 'Brocoli', 'Sauce soja', 'Huile de sésame', 'Ail'],
      steps: ['Blanchir le brocoli.', 'Saisir le bœuf à feu vif avec l’ail.', 'Ajouter la sauce et servir.'],
      image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=800',
    },

    // --- PESCÉTARIEN ---
    {
      name: 'Pavé de Saumon Teriyaki',
      dietId: getDietId('Pescétarien'),
      description: 'Un saumon laqué sucré-salé irrésistible.',
      ingredients: ['Pavés de saumon', 'Sauce Teriyaki', 'Graines de sésame', 'Riz'],
      steps: ['Mariner le saumon.', 'Saisir à la poêle côté peau.', 'Napper de sauce.'],
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800',
    },
    {
      name: 'Ceviche de Daurade au Citron Vert',
      dietId: getDietId('Pescétarien'),
      description: 'Le poisson "cuit" par l’acidité du citron vert, ultra frais.',
      ingredients: ['Filet de daurade', 'Citrons verts', 'Oignon rouge', 'Coriandre'],
      steps: ['Couper le poisson en dés.', 'Arroser de jus de citron.', 'Laisser mariner 10 min au frais.'],
      image: 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?q=80&w=800',
    },

    // --- CÉTOGÈNE (KETO) ---
    {
      name: 'Avocats au Four Façon Nid d’Œuf',
      dietId: getDietId('Cétogène'),
      description: 'Riche en bons lipides et pauvre en glucides.',
      ingredients: ['Avocats', 'Œufs', 'Bacon croustillant', 'Ciboulette'],
      steps: ['Couper les avocats en deux.', 'Casser un œuf dans chaque cavité.', 'Enfourner 15 min à 200°C.'],
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800',
    },
    {
      name: 'Saumon au Beurre d’Aneth',
      dietId: getDietId('Cétogène'),
      description: 'Le plein d’Oméga-3 et de saines graisses.',
      ingredients: ['Pavé de saumon', 'Beurre', 'Aneth fraîche', 'Citron'],
      steps: ['Poêler le saumon dans du beurre.', 'Préparer le beurre d’aneth.', 'Servir chaud.'],
      image: 'https://images.unsplash.com/photo-1574672280600-4accfa5b6f98?q=80&w=800',
    },

    // --- FLEXITARIEN ---
    {
      name: 'Salade de Quinoa et Poulet Grillé',
      dietId: getDietId('Flexitarien'),
      description: 'Équilibrée, protéinée et pleine de fraîcheur.',
      ingredients: ['Quinoa', 'Blanc de poulet', 'Féta', 'Concombre'],
      steps: ['Cuire le quinoa.', 'Griller le poulet.', 'Mélanger le tout au frais.'],
      image: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=800',
    },
    {
      name: 'Chili sin Carne Gourmand',
      dietId: getDietId('Flexitarien'),
      description: 'Une version végétarienne du chili qui séduit tout le monde.',
      ingredients: ['Haricots rouges', 'Maïs', 'Protéines de soja', 'Sauce tomate'],
      steps: ['Réhydrater le soja.', 'Mijoter avec la tomate et les épices.', 'Ajouter les haricots.'],
      image: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?q=80&w=800',
    },
    {
      name: 'Wraps d’Épeautre au Saumon Fumé',
      dietId: getDietId('Flexitarien'),
      description: 'Idéal pour un déjeuner sain sur le pouce.',
      ingredients: ['Wraps d’épeautre', 'Saumon fumé', 'Fromage frais', 'Concombre'],
      steps: ['Tartiner le wrap.', 'Disposer saumon et concombre.', 'Rouler serré.'],
      image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f06?q=80&w=800',
    },
  ];

  console.log(`🚀 Insertion de ${recipesData.length} recettes avec images...`);

  for (const recipe of recipesData) {
    await prisma.recipe.create({
      data: {
        name: recipe.name,
        dietId: recipe.dietId,
        description: recipe.description,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        image: recipe.image, // <-- L'image unique est maintenant bien transmise !
        UserId: adminUser.id,
      },
    });
  }

  console.log('✅ Base de données seedée avec de magnifiques images !');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });