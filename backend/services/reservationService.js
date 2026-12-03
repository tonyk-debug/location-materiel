import { Op } from "sequelize";
import sequelize from "../config/database.js";
import { Materiel, Reservation } from "../models/index.js";
import isUuid from "../utils/uuid.js";

export const STATUTS_ACTIFS = ["en_attente", "validee", "en_cours"];

//error -> errorhandler
function erreur(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function aujourdhui() {
  return new Date().toISOString().slice(0, 10);
}

// check date 
function estDateValide(texte) {
  if (typeof texte !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  const date = new Date(texte);
  return !isNaN(date) && date.toISOString().slice(0, 10) === texte;
}

// check periode
export function validerPeriode(debut, fin) {
  if (!estDateValide(debut) || !estDateValide(fin)) {
    return "Dates invalides (format attendu : AAAA-MM-JJ)";
  }
  if (fin < debut) {
    return "La date de fin doit être après la date de début";
  }
  return null;
}


export function trouverChevauchements(materielId, debut, fin, transaction) {
  return Reservation.findAll({
    where: {
      MaterielId: materielId,
      statut: STATUTS_ACTIFS,
      dateDebut: { [Op.lte]: fin },
      dateFin: { [Op.gte]: debut },
    },
    attributes: ["dateDebut", "dateFin"],
    order: [["dateDebut", "ASC"]],
    transaction,
  });
}

export async function creerReservation(userId, { materielId, dateDebut, dateFin }) {
  const erreurPeriode = validerPeriode(dateDebut, dateFin);
  if (erreurPeriode) {
    throw erreur(400, erreurPeriode);
  }
  if (dateDebut < aujourdhui()) {
    throw erreur(400, "La date de début ne peut pas être dans le passé");
  }
  if (!isUuid(materielId)) {
    throw erreur(404, "Matériel introuvable");
  }

  return sequelize.transaction(async (t) => {
    const materiel = await Materiel.findByPk(materielId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!materiel) {
      throw erreur(404, "Matériel introuvable");
    }
    if (materiel.etat !== "disponible") {
      throw erreur(400, "Ce matériel n'est pas disponible à la réservation");
    }

    const conflits = await trouverChevauchements(materielId, dateDebut, dateFin, t);
    if (conflits.length > 0) {
      throw erreur(409, "Ce matériel est déjà réservé sur cette période");
    }

    return Reservation.create(
      { UserId: userId, MaterielId: materielId, dateDebut, dateFin },
      { transaction: t }
    );
  });
}