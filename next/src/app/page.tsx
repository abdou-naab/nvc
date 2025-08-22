import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import {
  BugPlay,
  CalendarRange,
  GitPullRequest,
  Shapes,
  Zap,
} from "lucide-react";

const benefits = [
  {
    title: "Économisez de l'Espace",
    description:
      "Utilisez le codage différentiel ('Delta encoding') pour stocker les modifications uniquement + compression Zstd",
    icon: <Zap fill="yellow" size={35} />,
  },
  {
    title: "Pull Requests",
    description:
      "Examinez et fusionnez les modifications apportées par vos collègues et voyez les différences entre les versions",
    icon: <GitPullRequest size={35} className="text-fuchsia-600" />,
  },
  {
    title: "Suivez Tout",
    description:
      "Voyez le rapport mensuel d'activité et l'historique des modifications",
    icon: <CalendarRange size={35} className="text-sky-700" />,
  },
  {
    title: "Gérez les Problèmes",
    description:
      "Créez des tickets, commentez-les avec votre équipe, définissez leur statut et leurs priorités pour un suivi efficace.",
    icon: <BugPlay size={35} className="text-orange-500" />,
  },
];

const detailedFeatures = [
  {
    title: "Explorateur de fichiers",
    description:
      "un explorateur de fichiers riche en fonctionnalités avec la possibilité de visualiser et de télécharger des fichiers texte et bien plus encore.",

    images: ["/images/file-tree.png"],
  },
  {
    title: "Pull Requests",
    description:
      "suivez les pull requests et effectuez des actions sur chacune d'elles",
    images: ["/images/pr1.png", "/images/pr2.png"],
  },
  {
    title: "Comparateur de versions",
    description:
      "Comparez rapidement deux versions d'un fichier avec un affichage côte-à-côte.",
    images: ["/images/diff-viewer.png"],
  },
  {
    title: "Gestion des Problèmes et suggession",
    description:
      "Ouvrez, commentez et suivez les tickets en définissant leur statut et leurs priorités pour une gestion efficace.",
    images: ["/images/issue1.png", "/images/issue2.png"],
  },
  {
    title: "Rapport Mensuel",
    description:
      "Consultez les statistiques complètes du mois sélectionné, y compris les performances des utilisateurs individuels.",
    images: ["/images/report1.png", "/images/report2.png"],
  },
];

const steps = [
  {
    number: "01",
    title: "Créer un Projet",
    description: "Configurez votre projet et invitez votre équipe",
  },
  {
    number: "02",
    title: "Ajouter des Fichiers",
    description: "Téléchargez ou créez de nouveaux fichiers",
  },
  {
    number: "03",
    title: "Collaborer",
    description: "Verrouillez les fichiers, effectuez des modifications",
  },
  {
    number: "04",
    title: "Réviser & Fusionner",
    description: "Examinez et fusionnez les modifications approuvées",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center gap-0.5 h-full container">
      {/* Hero Section */}
      <section className="bg-gradient-to-tl from-blue-50 to-background text-primary rounded-lg w-full">
        <div className="container mx-auto px-6 py-20">
          <div className="flex flex-col  items-center">
            <div className="flex gap-6 items-center mb-6">
              <h1 className="text-4xl md:text-6xl font-bold pr-2  border-sky-800/80">
                NVC
              </h1>
              <div className="w-0.5 bg-sky-800/80 h-11"></div>
              <h2 className="text-center text-3xl md:text-4xl font-semibold text-stone-800">
                <span className="text-primary">N</span>ot only{" "}
                <span className="text-primary">V</span>erion{" "}
                <span className="text-primary">C</span>ontrol
              </h2>
            </div>
            <p className="text-xl mb-8 w-1/2 text-center text-pretty">
              Partager vos projects et fichiers avec l'équipe d'informatique,
              engager des modification, créer des tickets, et plus...
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-6">
            Pourquoi Choisir Notre Plateforme?
          </h2>
          <p className="text-center mb-16 text-xl">
            Il n'y a aucune raison, rien... absolument rien lol, sauf que GitHub
            n'est pas autorisé à être utilisé ici 😅
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="text-4xl mb-4">{benefit.icon}</div>
                  <CardTitle>{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Features Section */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-6">
          {detailedFeatures.map((feature, index) => (
            <div
              key={index}
              className={`flex flex-col ${
                index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              } 
                 items-center mb-20 gap-8`}
            >
              <div className="md:w-1/2">
                <h3 className="text-3xl font-bold mb-4">{feature.title}</h3>
                <p className="text-xl text-muted-foreground">
                  {feature.description}
                </p>
              </div>
              <div className="flex flex-col space-y-3 md:w-1/2">
                {feature.images.map((img, i) => (
                  <Image
                    key={i}
                    src={img}
                    alt={feature.title}
                    width={850}
                    height={380}
                    className="rounded-lg shadow-lg"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">
            Comment Ça Marche
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="text-3xl font-bold text-primary mb-4">
                    {step.number}
                  </div>
                  <CardTitle>{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Improvements Section */}
      <section className="py-20 bg-muted w-full">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            Améliorations possibles
          </h2>

          <div>
            <h3 className="text-xl font-semibold mb-3">
              Modifications et améliorations pouvant être apportées dans un
              avenir proche:
            </h3>
            <ul className="pl-3 space-y-2">
              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Implémenter correctement l'autorisation sur l'ensemble de
                  l'application
                </span>
              </li>

              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Simplifier l'explorateur de fichiers (réduire sa complexité
                  actuelle).
                </span>
              </li>

              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Fiabiliser la gestion des versions : rendre la création, la
                  modification, le renommage et le verrouillage des versions
                  plus robustes et résistants aux erreurs.
                </span>
              </li>

              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Améliorer les statistiques pour mieux suivre l'activité et les
                  performances.
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-1 mt-8">
              Possibilités d'amélioration à plus long terme.
            </h3>
            <ul className="pl-3 space-y-2">
              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Intégrer un backend Git afin de simplifier la logique serveur.
                </span>
              </li>

              <li className="flex items-center gap-2">
                <Shapes size={16} />
                <span>
                  Déployer un assistant local basé sur un modèle de langage
                  léger (LLM) entraîné sur les fichiers du l'application pour
                  accélérer le travail d'équipe.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <br />
    </div>
  );
}
