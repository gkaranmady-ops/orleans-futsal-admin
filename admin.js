
/* ================================================
   ORLÉANS FUTSAL - ADMINISTRATION
   Fichier : admin.js

   Ce fichier permet de gérer les actualités
   et les matchs depuis l'administration.

   Les informations sont enregistrées dans
   le navigateur avec localStorage.
================================================ */


/* ================================================
   1. RÉCUPÉRER LES ÉLÉMENTS DES ACTUALITÉS
================================================ */

// Je récupère les champs du formulaire des actualités.

const formulaire = document.getElementById("form-actualite");
const listeActualites = document.getElementById("liste-actualites");

const champTitre = document.getElementById("titre");
const champCategorie = document.getElementById("categorie");
const champImage = document.getElementById("image");
const champTexte = document.getElementById("texte");

// Nom utilisé pour retrouver les actualités enregistrées.
const CLE_STOCKAGE = "orleansFutsalActualites";

// Je garde l'identifiant de l'article en cours de modification.
let actualiteEnModification = null;


/* ================================================
   2. RÉCUPÉRER LES ACTUALITÉS
================================================ */

function recupererActualites() {

    const donnees = localStorage.getItem(CLE_STOCKAGE);

    if (donnees === null) {
        return [];
    }

    try {

        return JSON.parse(donnees);

    } catch (erreur) {

        console.error("Erreur de lecture :", erreur);

        return [];

    }

}


/* ================================================
   3. ENREGISTRER LES ACTUALITÉS
================================================ */

function sauvegarderActualites(actualites) {

    localStorage.setItem(
        CLE_STOCKAGE,
        JSON.stringify(actualites)
    );

}


/* ================================================
   4. CONVERTIR UNE IMAGE
================================================ */

// Je transforme une image en texte pour pouvoir
// l'enregistrer dans le stockage du navigateur.

function convertirImageEnTexte(fichier) {

    return new Promise((resolve, reject) => {

        const lecteur = new FileReader();

        lecteur.onload = function () {
            resolve(lecteur.result);
        };

        lecteur.onerror = function () {
            reject(new Error("Impossible de lire la photo."));
        };

        lecteur.readAsDataURL(fichier);

    });

}


/* ================================================
   5. AFFICHER LES ACTUALITÉS
================================================ */

function afficherActualites() {

    if (!listeActualites) {
        return;
    }

    const actualites = recupererActualites();

    listeActualites.replaceChildren();

    // Message affiché si aucun article n'existe.

    if (actualites.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent =
            "Aucune actualité enregistrée pour le moment.";

        listeActualites.appendChild(message);

        return;
    }

    // Correspondance entre les valeurs et les noms des catégories.

    const categories = {
        club: "Vie du club",
        sportif: "Sportif",
        inclusif: "Inclusif"
    };

    // Je parcours les actualités pour créer les cartes.

    actualites.forEach(function (actualite) {

        const carte = document.createElement("article");

        carte.className = "actualite-card";

        // Affichage de la photo si elle existe.

        if (actualite.image) {

            const photo = document.createElement("img");

            photo.src = actualite.image;
            photo.alt = "Photo de l'actualité";
            photo.className = "actualite-image";

            carte.appendChild(photo);

        }

        // Titre de l'article.

        const titre = document.createElement("h3");

        titre.textContent = actualite.titre;

        carte.appendChild(titre);

        // Catégorie de l'article.

        const categorie = document.createElement("p");

        categorie.className = "actualite-categorie";

        categorie.textContent =
            categories[actualite.categorie] || actualite.categorie;

        carte.appendChild(categorie);

        // Texte de l'article.

        const texte = document.createElement("p");

        texte.textContent = actualite.texte;

        carte.appendChild(texte);

        // Date de publication.

        const date = document.createElement("small");

        date.textContent = "Publié le " + actualite.date;

        carte.appendChild(date);

        // Bouton pour modifier l'article.

        const boutonModifier = document.createElement("button");

        boutonModifier.type = "button";
        boutonModifier.textContent = "Modifier";
        boutonModifier.className = "edit-button";

        boutonModifier.addEventListener("click", function () {

            modifierActualite(actualite.id);

        });

        carte.appendChild(boutonModifier);

        // Bouton pour supprimer l'article.

        const boutonSupprimer = document.createElement("button");

        boutonSupprimer.type = "button";
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.className = "delete-button";

        boutonSupprimer.addEventListener("click", function () {

            supprimerActualite(actualite.id);

        });

        carte.appendChild(boutonSupprimer);

        listeActualites.appendChild(carte);

    });

}


/* ================================================
   6. MODIFIER UNE ACTUALITÉ
================================================ */

function modifierActualite(id) {

    const actualites = recupererActualites();

    const actualite = actualites.find(function (article) {

        return article.id === id;

    });

    if (!actualite) {
        return;
    }

    actualiteEnModification = id;

    // Je remets les anciennes informations dans le formulaire.

    champTitre.value = actualite.titre;

    const correspondanceCategories = {
        "Vie du club": "club",
        "Sportif": "sportif",
        "Inclusif": "inclusif"
    };

    champCategorie.value =
        correspondanceCategories[actualite.categorie]
        || actualite.categorie;

    champTexte.value = actualite.texte;

    // Je change le texte du bouton.

    const boutonPublier = formulaire.querySelector(
        'button[type="submit"]'
    );

    boutonPublier.textContent = "Enregistrer les modifications";

    afficherBoutonAnnuler();

    formulaire.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* ================================================
   7. AJOUTER LE BOUTON ANNULER
================================================ */

function afficherBoutonAnnuler() {

    let boutonAnnuler = document.getElementById(
        "annuler-modification"
    );

    if (boutonAnnuler) {
        return;
    }

    boutonAnnuler = document.createElement("button");

    boutonAnnuler.type = "button";
    boutonAnnuler.id = "annuler-modification";
    boutonAnnuler.textContent = "Annuler la modification";
    boutonAnnuler.className = "cancel-button";

    boutonAnnuler.addEventListener("click", annulerModification);

    formulaire.appendChild(boutonAnnuler);

}


/* ================================================
   8. ANNULER LA MODIFICATION
================================================ */

function annulerModification() {

    actualiteEnModification = null;

    formulaire.reset();

    const boutonPublier = formulaire.querySelector(
        'button[type="submit"]'
    );

    boutonPublier.textContent = "Publier l'actualité";

    const boutonAnnuler = document.getElementById(
        "annuler-modification"
    );

    if (boutonAnnuler) {
        boutonAnnuler.remove();
    }

}


/* ================================================
   9. AJOUTER OU MODIFIER UNE ACTUALITÉ
================================================ */

if (formulaire) {

    formulaire.addEventListener("submit", async function (event) {

        event.preventDefault();

        const titre = champTitre.value.trim();
        const categorieChoisie = champCategorie.value;
        const texte = champTexte.value.trim();

        // Je vérifie les champs obligatoires.

        if (!titre || !categorieChoisie || !texte) {

            alert("Merci de remplir tous les champs obligatoires.");

            return;

        }

        const categories = {
            club: "Vie du club",
            sportif: "Sportif",
            inclusif: "Inclusif"
        };

        const fichierImage = champImage.files[0];

        const actualites = recupererActualites();

        let image = "";

        try {

            // Je vérifie la taille de la photo.

            if (fichierImage) {

                if (fichierImage.size > 1024 * 1024) {

                    alert("La photo doit faire moins de 1 Mo.");

                    return;

                }

                image = await convertirImageEnTexte(fichierImage);

            }


            // MODIFICATION D'UN ARTICLE

            if (actualiteEnModification !== null) {

                const index = actualites.findIndex(function (article) {

                    return article.id === actualiteEnModification;

                });

                if (index === -1) {

                    alert("Cette actualité est introuvable.");

                    annulerModification();

                    return;

                }

                const ancienneImage = actualites[index].image;

                actualites[index] = {

                    ...actualites[index],

                    titre: titre,

                    categorie: categories[categorieChoisie],

                    texte: texte,

                    image: image || ancienneImage

                };

                sauvegarderActualites(actualites);

                alert("L'actualité a bien été modifiée !");

                annulerModification();

            }


            // AJOUT D'UN ARTICLE

            else {

                const nouvelleActualite = {

                    id: Date.now(),

                    titre: titre,

                    categorie: categories[categorieChoisie],

                    texte: texte,

                    image: image,

                    date: new Date().toLocaleDateString("fr-FR")

                };

                actualites.unshift(nouvelleActualite);

                sauvegarderActualites(actualites);

                formulaire.reset();

                alert("L'actualité a bien été ajoutée !");

            }

            afficherActualites();

        } catch (erreur) {

            console.error("Erreur :", erreur);

            alert(
                "Impossible d'enregistrer l'actualité. " +
                "Vérifie la photo et l'espace de stockage."
            );

        }

    });

}


/* ================================================
   10. SUPPRIMER UNE ACTUALITÉ
================================================ */

function supprimerActualite(id) {

    const confirmation = confirm(
        "Veux-tu vraiment supprimer cette actualité ?"
    );

    if (!confirmation) {
        return;
    }

    const actualites = recupererActualites();

    const nouvellesActualites = actualites.filter(function (article) {

        return article.id !== id;

    });

    sauvegarderActualites(nouvellesActualites);

    if (actualiteEnModification === id) {

        annulerModification();

    }

    afficherActualites();

}


/* ================================================
   11. CHARGER LES ACTUALITÉS AU DÉMARRAGE
================================================ */

if (listeActualites) {

    afficherActualites();

}


/* ================================================
   12. GESTION DES MATCHS
================================================ */


/* ================================================
   12.1 RÉCUPÉRER LES ÉLÉMENTS DU FORMULAIRE
================================================ */

// Je récupère les champs de la page Matchs.

const formulaireMatch = document.getElementById("form-match");

const listeMatchs = document.getElementById("liste-matchs");

const champPosition = document.getElementById("position-match");
const champEquipeAdverse = document.getElementById("equipe-exterieure");

const champLogoAdverse = document.getElementById("logo-adverse");
const apercuLogoAdverse = document.getElementById("apercu-logo-adverse");

const champDateMatch = document.getElementById("date-match");
const champHeureMatch = document.getElementById("heure-match");
const champLieuMatch = document.getElementById("lieu-match");

const champScoreDomicile = document.getElementById("score-domicile");
const champScoreExterieur = document.getElementById("score-exterieur");

// Nom du club et chemin de son logo.

const NOM_CLUB = "Orléans Futsal";
const LOGO_CLUB = "logo-orleans-futsal.png";

// Nom utilisé pour enregistrer les matchs.

const CLE_STOCKAGE_MATCHS = "orleansFutsalMatchs";

// Je garde le logo adverse sélectionné avant l'enregistrement.

let logoAdverseEnCours = "";


/* ================================================
   12.2 RÉCUPÉRER LES MATCHS
================================================ */

function recupererMatchs() {

    const donnees = localStorage.getItem(CLE_STOCKAGE_MATCHS);

    if (donnees === null) {
        return [];
    }

    try {

        return JSON.parse(donnees);

    } catch (erreur) {

        console.error("Erreur de lecture des matchs :", erreur);

        return [];

    }

}


/* ================================================
   12.3 ENREGISTRER LES MATCHS
================================================ */

function sauvegarderMatchs(matchs) {

    localStorage.setItem(
        CLE_STOCKAGE_MATCHS,
        JSON.stringify(matchs)
    );

}


/* ================================================
   12.4 APERÇU DU LOGO ADVERSE
================================================ */

// Quand je sélectionne un logo, je l'affiche
// directement dans le formulaire.

if (champLogoAdverse && apercuLogoAdverse) {

    champLogoAdverse.addEventListener("change", async function () {

        const fichier = champLogoAdverse.files[0];

        if (!fichier) {

            logoAdverseEnCours = "";

            apercuLogoAdverse.src = "";
            apercuLogoAdverse.hidden = true;

            return;

        }

        // Je vérifie que le fichier est bien une image.

        if (!fichier.type.startsWith("image/")) {

            alert("Merci de sélectionner une image.");

            champLogoAdverse.value = "";

            logoAdverseEnCours = "";

            apercuLogoAdverse.hidden = true;

            return;

        }

        // Je limite la taille du logo à 1 Mo.

        if (fichier.size > 1024 * 1024) {

            alert("Le logo doit faire moins de 1 Mo.");

            champLogoAdverse.value = "";

            logoAdverseEnCours = "";

            apercuLogoAdverse.hidden = true;

            return;

        }

        try {

            // Je convertis le logo pour pouvoir le sauvegarder.

            logoAdverseEnCours = await convertirImageEnTexte(fichier);

            // J'affiche l'aperçu.

            apercuLogoAdverse.src = logoAdverseEnCours;

            apercuLogoAdverse.hidden = false;

        } catch (erreur) {

            console.error("Erreur avec le logo :", erreur);

            alert("Impossible de charger ce logo.");

        }

    });

}


/* ================================================
   12.5 METTRE À JOUR L'AFFICHAGE DOMICILE / EXTÉRIEUR
================================================ */

function actualiserPositionMatch() {

    if (!formulaireMatch) {
        return;
    }

    const equipes = formulaireMatch.querySelectorAll(".team-box");

    const versus = formulaireMatch.querySelector(".versus");

    const labelEquipeClub = document.getElementById("label-equipe-club");

    const labelEquipeAdverse = document.getElementById("label-equipe-adverse");

    const labelScoreDomicile = document.getElementById("label-score-domicile");

    const labelScoreExterieur = document.getElementById("label-score-exterieur");

    // Je vérifie que les éléments existent.

    if (
        equipes.length < 2 ||
        !versus ||
        !labelEquipeClub ||
        !labelEquipeAdverse ||
        !labelScoreDomicile ||
        !labelScoreExterieur
    ) {
        return;
    }

    // Orléans Futsal joue à domicile.

    if (champPosition.value === "domicile") {

        equipes[0].style.order = "1";
        versus.style.order = "2";
        equipes[1].style.order = "3";

        labelEquipeClub.textContent = "Équipe à domicile";
        labelEquipeAdverse.textContent = "Équipe extérieure";

        labelScoreDomicile.textContent = "Score Orléans Futsal";
        labelScoreExterieur.textContent = "Score équipe adverse";

    }

    // Orléans Futsal joue à l'extérieur.

    else {

        equipes[0].style.order = "3";
        versus.style.order = "2";
        equipes[1].style.order = "1";

        labelEquipeClub.textContent = "Équipe extérieure";
        labelEquipeAdverse.textContent = "Équipe à domicile";

        labelScoreDomicile.textContent = "Score équipe adverse";
        labelScoreExterieur.textContent = "Score Orléans Futsal";

    }

}


// Je mets à jour l'affichage quand je change la position.

if (formulaireMatch && champPosition) {

    champPosition.addEventListener("change", actualiserPositionMatch);

    actualiserPositionMatch();

}


/* ================================================
   12.6 CRÉER UNE ÉQUIPE DANS UNE CARTE
================================================ */

// Cette fonction crée une équipe avec son logo et son nom.
// Elle sera utilisée pour les deux équipes du match.

function creerEquipeMatch(nom, logo) {

    const equipe = document.createElement("div");

    equipe.className = "match-card-team";

    // J'affiche le logo seulement s'il existe.

    if (logo) {

        const image = document.createElement("img");

        image.src = logo;
        image.alt = "Logo de " + nom;

        equipe.appendChild(image);

    }

    // J'ajoute le nom de l'équipe.

    const nomEquipe = document.createElement("strong");

    nomEquipe.textContent = nom;

    equipe.appendChild(nomEquipe);

    return equipe;

}


/* ================================================
   12.7 AFFICHER LES MATCHS
================================================ */

function afficherMatchs() {

    if (!listeMatchs) {
        return;
    }

    const matchs = recupererMatchs();

    listeMatchs.replaceChildren();

    // Je compte les matchs qui ont déjà un score.

    const matchsTermines = matchs.filter(function (match) {

        return match.scoreDomicile !== null &&
               match.scoreExterieur !== null;

    });

    const matchsAVenir = matchs.length - matchsTermines.length;

    // Je mets à jour les trois chiffres en haut de page.

    const compteurAVenir = document.getElementById("nombre-a-venir");
    const compteurTermines = document.getElementById("nombre-termines");
    const compteurTotal = document.getElementById("nombre-total");

    if (compteurAVenir) {
        compteurAVenir.textContent = matchsAVenir;
    }

    if (compteurTermines) {
        compteurTermines.textContent = matchsTermines.length;
    }

    if (compteurTotal) {
        compteurTotal.textContent = matchs.length;
    }

    // Message si aucun match n'est enregistré.

    if (matchs.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "Aucun match enregistré pour le moment.";

        listeMatchs.appendChild(message);

        return;

    }

    // Je classe les matchs par date et par heure.

    matchs.sort(function (a, b) {

        const dateA = new Date(a.date + "T" + a.heure);
        const dateB = new Date(b.date + "T" + b.heure);

        return dateA - dateB;

    });

    // Je crée une carte pour chaque match.

    matchs.forEach(function (match) {

        const carte = document.createElement("article");

        carte.className = "match-card";


        // En-tête de la carte.

        const entete = document.createElement("div");

        entete.className = "match-card-header";

        const statut = document.createElement("span");

        statut.className = "match-status";

        if (
            match.scoreDomicile !== null &&
            match.scoreExterieur !== null
        ) {

            statut.textContent = "Terminé";

        } else {

            statut.textContent = "À venir";

        }

        entete.appendChild(statut);

        carte.appendChild(entete);


        // Partie qui affiche les deux équipes.

        const equipes = document.createElement("div");

        equipes.className = "match-card-teams";

        // Je récupère le logo de chaque équipe.
        // Pour les anciens matchs, le logo adverse peut être absent.

        let logoDomicile = "";
        let logoExterieur = "";

        if (match.position === "domicile") {

            logoDomicile = LOGO_CLUB;
            logoExterieur = match.logoAdverse || "";

        } else {

            logoDomicile = match.logoAdverse || "";
            logoExterieur = LOGO_CLUB;

        }

        // Je crée les deux équipes avec leurs logos.

        const equipeDomicile = creerEquipeMatch(
            match.equipeDomicile,
            logoDomicile
        );

        const equipeExterieure = creerEquipeMatch(
            match.equipeExterieure,
            logoExterieur
        );


        // J'affiche le score ou VS.

        const score = document.createElement("span");

        score.className = "match-card-score";

        if (
            match.scoreDomicile !== null &&
            match.scoreExterieur !== null
        ) {

            score.textContent =
                match.scoreDomicile + " - " + match.scoreExterieur;

        } else {

            score.textContent = "VS";

        }

        equipes.appendChild(equipeDomicile);
        equipes.appendChild(score);
        equipes.appendChild(equipeExterieure);

        carte.appendChild(equipes);


        // Informations du match.

        const informations = document.createElement("p");

        informations.className = "match-card-info";

        informations.textContent =
            "Le " + match.date +
            " à " + match.heure +
            " | " + match.lieu;

        carte.appendChild(informations);


        // Bouton pour supprimer le match.

        const boutonSupprimer = document.createElement("button");

        boutonSupprimer.type = "button";
        boutonSupprimer.className = "delete-button";
        boutonSupprimer.textContent = "Supprimer";

        boutonSupprimer.addEventListener("click", function () {

            supprimerMatch(match.id);

        });

        carte.appendChild(boutonSupprimer);

        listeMatchs.appendChild(carte);

    });

}


/* ================================================
   12.8 AJOUTER UN MATCH
================================================ */

if (formulaireMatch) {

    formulaireMatch.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Je récupère les informations saisies.

        const position = champPosition.value;

        const equipeAdverse = champEquipeAdverse.value.trim();

        const date = champDateMatch.value;

        const heure = champHeureMatch.value;

        const lieu = champLieuMatch.value.trim();

        const scoreDomicileSaisi = champScoreDomicile.value;

        const scoreExterieurSaisi = champScoreExterieur.value;

        // Je vérifie les informations obligatoires.

        if (!equipeAdverse || !date || !heure || !lieu) {

            alert("Merci de remplir les informations du match.");

            return;

        }

        // Je vérifie que les deux scores sont remplis ensemble.

        if (
            (scoreDomicileSaisi === "" && scoreExterieurSaisi !== "") ||
            (scoreDomicileSaisi !== "" && scoreExterieurSaisi === "")
        ) {

            alert("Merci de remplir les deux scores ou de les laisser vides.");

            return;

        }

        // Je vérifie que les scores sont positifs.

        if (
            scoreDomicileSaisi !== "" &&
            (
                Number(scoreDomicileSaisi) < 0 ||
                Number(scoreExterieurSaisi) < 0
            )
        ) {

            alert("Les scores ne peuvent pas être négatifs.");

            return;

        }

        // Je récupère le logo adverse sélectionné.

        let logoAdverse = logoAdverseEnCours;

        // Je prépare le nom des équipes selon la position du club.

        let equipeDomicile;
        let equipeExterieure;

        if (position === "domicile") {

            equipeDomicile = NOM_CLUB;
            equipeExterieure = equipeAdverse;

        } else {

            equipeDomicile = equipeAdverse;
            equipeExterieure = NOM_CLUB;

        }

        // Je prépare les scores.

        let scoreDomicile = null;
        let scoreExterieur = null;

        if (scoreDomicileSaisi !== "" && scoreExterieurSaisi !== "") {

            scoreDomicile = Number(scoreDomicileSaisi);
            scoreExterieur = Number(scoreExterieurSaisi);

        }

        // Je crée le nouvel objet match.

        const nouveauMatch = {

            id: Date.now(),

            equipeDomicile: equipeDomicile,

            equipeExterieure: equipeExterieure,

            position: position,

            logoAdverse: logoAdverse,

            date: date,

            heure: heure,

            lieu: lieu,

            scoreDomicile: scoreDomicile,

            scoreExterieur: scoreExterieur

        };

        // Je récupère les matchs déjà enregistrés.

        const matchs = recupererMatchs();

        matchs.push(nouveauMatch);

        sauvegarderMatchs(matchs);

        // Je vide le formulaire et l'aperçu du logo.

        formulaireMatch.reset();

        logoAdverseEnCours = "";

        if (apercuLogoAdverse) {

            apercuLogoAdverse.src = "";
            apercuLogoAdverse.hidden = true;

        }

        // Je remets la position sur domicile.

        champPosition.value = "domicile";

        actualiserPositionMatch();

        // Je mets à jour le calendrier.

        afficherMatchs();

        alert("Le match a bien été ajouté !");

    });

}


/* ================================================
   12.9 SUPPRIMER UN MATCH
================================================ */

function supprimerMatch(id) {

    const confirmation = confirm(
        "Veux-tu vraiment supprimer ce match ?"
    );

    if (!confirmation) {
        return;
    }

    const matchs = recupererMatchs();

    const nouveauxMatchs = matchs.filter(function (match) {

        return match.id !== id;

    });

    sauvegarderMatchs(nouveauxMatchs);

    afficherMatchs();

}


/* ================================================
   12.10 CHARGER LES MATCHS AU DÉMARRAGE
================================================ */

// Quand j'ouvre la page Matchs, je charge les matchs enregistrés.

if (listeMatchs) {

    afficherMatchs();

}

/* ================================================
   13. GESTION DES PARTENAIRES
================================================ */


/* ================================================
   13.1 RÉCUPÉRER LES ÉLÉMENTS DU FORMULAIRE
================================================ */

// Je récupère les champs de la page Partenaires.

const formulairePartenaire = document.getElementById("form-partenaire");

const listePartenaires = document.getElementById("liste-partenaires");

const champNomPartenaire = document.getElementById("nom-partenaire");

const champSitePartenaire = document.getElementById("site-partenaire");

const champLogoPartenaire = document.getElementById("logo-partenaire");

const apercuLogoPartenaire = document.getElementById("apercu-logo-partenaire");

// Nom utilisé pour enregistrer les partenaires.

const CLE_STOCKAGE_PARTENAIRES = "orleansFutsalPartenaires";

// Je garde l'identifiant du partenaire en cours de modification.

let partenaireEnModification = null;

// Je garde le logo sélectionné avant l'enregistrement.

let logoPartenaireEnCours = "";


/* ================================================
   13.2 RÉCUPÉRER LES PARTENAIRES
================================================ */

function recupererPartenaires() {

    const donnees = localStorage.getItem(CLE_STOCKAGE_PARTENAIRES);

    if (donnees === null) {
        return [];
    }

    try {

        return JSON.parse(donnees);

    } catch (erreur) {

        console.error("Erreur de lecture des partenaires :", erreur);

        return [];

    }

}


/* ================================================
   13.3 ENREGISTRER LES PARTENAIRES
================================================ */

function sauvegarderPartenaires(partenaires) {

    localStorage.setItem(
        CLE_STOCKAGE_PARTENAIRES,
        JSON.stringify(partenaires)
    );

}


/* ================================================
   13.4 APERÇU DU LOGO DU PARTENAIRE
================================================ */

// Quand je sélectionne un logo, je l'affiche
// directement dans le formulaire.

if (champLogoPartenaire && apercuLogoPartenaire) {

    champLogoPartenaire.addEventListener("change", async function () {

        const fichier = champLogoPartenaire.files[0];

        if (!fichier) {

            logoPartenaireEnCours = "";

            apercuLogoPartenaire.src = "";
            apercuLogoPartenaire.hidden = true;

            return;

        }

        // Je vérifie que le fichier est bien une image.

        if (!fichier.type.startsWith("image/")) {

            alert("Merci de sélectionner une image.");

            champLogoPartenaire.value = "";

            logoPartenaireEnCours = "";

            apercuLogoPartenaire.hidden = true;

            return;

        }

        // Je limite la taille du logo à 1 Mo.

        if (fichier.size > 1024 * 1024) {

            alert("Le logo doit faire moins de 1 Mo.");

            champLogoPartenaire.value = "";

            logoPartenaireEnCours = "";

            apercuLogoPartenaire.hidden = true;

            return;

        }

        try {

            // Je convertis le logo pour pouvoir le sauvegarder.

            logoPartenaireEnCours = await convertirImageEnTexte(fichier);

            // J'affiche l'aperçu du logo.

            apercuLogoPartenaire.src = logoPartenaireEnCours;

            apercuLogoPartenaire.hidden = false;

        } catch (erreur) {

            console.error("Erreur avec le logo :", erreur);

            alert("Impossible de charger ce logo.");

        }

    });

}


/* ================================================
   13.5 AFFICHER LES PARTENAIRES
================================================ */

function afficherPartenaires() {

    if (!listePartenaires) {
        return;
    }

    const partenaires = recupererPartenaires();

    listePartenaires.replaceChildren();

    // Message affiché si aucun partenaire n'existe.

    if (partenaires.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "Aucun partenaire enregistré pour le moment.";

        listePartenaires.appendChild(message);

        return;

    }

    // Je parcours les partenaires pour créer les cartes.

    partenaires.forEach(function (partenaire) {

        const carte = document.createElement("article");

        carte.className = "partenaire-card";

        // J'affiche le logo s'il existe.

        if (partenaire.logo) {

            const logo = document.createElement("img");

            logo.src = partenaire.logo;

            logo.alt = "Logo de " + partenaire.nom;

            logo.className = "partenaire-logo";

            carte.appendChild(logo);

        }

        // J'affiche le nom du partenaire.

        const nom = document.createElement("h3");

        nom.textContent = partenaire.nom;

        carte.appendChild(nom);

        // J'affiche le site internet s'il a été renseigné.

        if (partenaire.site) {

            const lien = document.createElement("a");

            lien.textContent = partenaire.site;

            lien.href = partenaire.site;

            lien.target = "_blank";

            lien.rel = "noopener noreferrer";

            carte.appendChild(lien);

        }

        // Je crée une zone pour les boutons.

        const actions = document.createElement("div");

        actions.className = "partenaire-actions";

        // Bouton pour modifier le partenaire.

        const boutonModifier = document.createElement("button");

        boutonModifier.type = "button";

        boutonModifier.textContent = "Modifier";

        boutonModifier.className = "edit-button";

        boutonModifier.addEventListener("click", function () {

            modifierPartenaire(partenaire.id);

        });

        actions.appendChild(boutonModifier);

        // Bouton pour supprimer le partenaire.

        const boutonSupprimer = document.createElement("button");

        boutonSupprimer.type = "button";

        boutonSupprimer.textContent = "Supprimer";

        boutonSupprimer.className = "delete-button";

        boutonSupprimer.addEventListener("click", function () {

            supprimerPartenaire(partenaire.id);

        });

        actions.appendChild(boutonSupprimer);

        carte.appendChild(actions);

        listePartenaires.appendChild(carte);

    });

}


/* ================================================
   13.6 MODIFIER UN PARTENAIRE
================================================ */

function modifierPartenaire(id) {

    const partenaires = recupererPartenaires();

    const partenaire = partenaires.find(function (element) {

        return element.id === id;

    });

    if (!partenaire) {
        return;
    }

    partenaireEnModification = id;

    // Je remets les anciennes informations dans le formulaire.

    champNomPartenaire.value = partenaire.nom;

    champSitePartenaire.value = partenaire.site || "";

    // Je réaffiche son ancien logo.

    logoPartenaireEnCours = partenaire.logo || "";

    if (apercuLogoPartenaire) {

        if (logoPartenaireEnCours) {

            apercuLogoPartenaire.src = logoPartenaireEnCours;

            apercuLogoPartenaire.hidden = false;

        } else {

            apercuLogoPartenaire.src = "";

            apercuLogoPartenaire.hidden = true;

        }

    }

    // Je change le texte du bouton principal.

    const boutonAjouter = formulairePartenaire.querySelector(
        'button[type="submit"]'
    );

    boutonAjouter.textContent = "Enregistrer les modifications";

    afficherBoutonAnnulerPartenaire();

    formulairePartenaire.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* ================================================
   13.7 AJOUTER LE BOUTON ANNULER
================================================ */

function afficherBoutonAnnulerPartenaire() {

    let boutonAnnuler = document.getElementById(
        "annuler-modification-partenaire"
    );

    if (boutonAnnuler) {
        return;
    }

    boutonAnnuler = document.createElement("button");

    boutonAnnuler.type = "button";

    boutonAnnuler.id = "annuler-modification-partenaire";

    boutonAnnuler.textContent = "Annuler la modification";

    boutonAnnuler.className = "cancel-button";

    boutonAnnuler.addEventListener(
        "click",
        annulerModificationPartenaire
    );

    formulairePartenaire.appendChild(boutonAnnuler);

}


/* ================================================
   13.8 ANNULER LA MODIFICATION
================================================ */

function annulerModificationPartenaire() {

    partenaireEnModification = null;

    logoPartenaireEnCours = "";

    formulairePartenaire.reset();

    // Je remets le texte du bouton principal.

    const boutonAjouter = formulairePartenaire.querySelector(
        'button[type="submit"]'
    );

    boutonAjouter.textContent = "Ajouter le partenaire";

    // Je retire le bouton Annuler.

    const boutonAnnuler = document.getElementById(
        "annuler-modification-partenaire"
    );

    if (boutonAnnuler) {
        boutonAnnuler.remove();
    }

    // Je retire l'aperçu du logo.

    if (apercuLogoPartenaire) {

        apercuLogoPartenaire.src = "";

        apercuLogoPartenaire.hidden = true;

    }

}


/* ================================================
   13.9 AJOUTER OU MODIFIER UN PARTENAIRE
================================================ */

if (formulairePartenaire) {

    formulairePartenaire.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Je récupère les informations saisies.

        const nom = champNomPartenaire.value.trim();

        let site = champSitePartenaire.value.trim();

        const fichierLogo = champLogoPartenaire.files[0];

        // Je vérifie que le nom est renseigné.

        if (!nom) {

            alert("Merci de renseigner le nom du partenaire.");

            return;

        }

        // Je vérifie et prépare l'adresse du site internet.

        if (site) {

            try {

                // Si le lien ne commence pas par https:// ou http://,
                // je rajoute automatiquement https://.

                if (!/^https?:\/\//i.test(site)) {

                    site = "https://" + site;

                }

                const adresse = new URL(site);

                // Je refuse les liens qui ne sont pas des sites web.

                if (
                    adresse.protocol !== "https:" &&
                    adresse.protocol !== "http:"
                ) {

                    throw new Error("Adresse non autorisée.");

                }

                site = adresse.href;

            } catch (erreur) {

                alert("Merci de renseigner une adresse de site internet valide.");

                return;

            }

        }

        // Je récupère les partenaires déjà enregistrés.

        const partenaires = recupererPartenaires();

        let logo = logoPartenaireEnCours;

        try {

            // Je vérifie la taille du nouveau logo.

            if (fichierLogo) {

                if (fichierLogo.size > 1024 * 1024) {

                    alert("Le logo doit faire moins de 1 Mo.");

                    return;

                }

                logo = await convertirImageEnTexte(fichierLogo);

            }


            // MODIFICATION D'UN PARTENAIRE

            if (partenaireEnModification !== null) {

                const index = partenaires.findIndex(function (partenaire) {

                    return partenaire.id === partenaireEnModification;

                });

                if (index === -1) {

                    alert("Ce partenaire est introuvable.");

                    annulerModificationPartenaire();

                    return;

                }

                // Je remplace les anciennes informations.

                partenaires[index] = {

                    ...partenaires[index],

                    nom: nom,

                    site: site,

                    logo: logo

                };

                sauvegarderPartenaires(partenaires);

                alert("Le partenaire a bien été modifié !");

                annulerModificationPartenaire();

            }


            // AJOUT D'UN PARTENAIRE

            else {

                const nouveauPartenaire = {

                    id: Date.now(),

                    nom: nom,

                    site: site,

                    logo: logo

                };

                partenaires.push(nouveauPartenaire);

                sauvegarderPartenaires(partenaires);

                formulairePartenaire.reset();

                logoPartenaireEnCours = "";

                if (apercuLogoPartenaire) {

                    apercuLogoPartenaire.src = "";

                    apercuLogoPartenaire.hidden = true;

                }

                alert("Le partenaire a bien été ajouté !");

            }

            // Je mets à jour la liste des partenaires.

            afficherPartenaires();

        } catch (erreur) {

            console.error("Erreur avec le partenaire :", erreur);

            alert(
                "Impossible d'enregistrer le partenaire. " +
                "Vérifie le logo et l'espace de stockage."
            );

        }

    });

}


/* ================================================
   13.10 SUPPRIMER UN PARTENAIRE
================================================ */

function supprimerPartenaire(id) {

    const confirmation = confirm(
        "Veux-tu vraiment supprimer ce partenaire ?"
    );

    if (!confirmation) {
        return;
    }

    const partenaires = recupererPartenaires();

    const nouveauxPartenaires = partenaires.filter(function (partenaire) {

        return partenaire.id !== id;

    });

    sauvegarderPartenaires(nouveauxPartenaires);

    // Si le partenaire supprimé était en modification,
    // je remets le formulaire à zéro.

    if (partenaireEnModification === id) {

        annulerModificationPartenaire();

    }

    afficherPartenaires();

}


/* ================================================
   13.11 CHARGER LES PARTENAIRES AU DÉMARRAGE
================================================ */

// Quand j'ouvre la page Partenaires,
// je charge les partenaires déjà enregistrés.

if (listePartenaires) {

    afficherPartenaires();

}
