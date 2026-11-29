# Cours Alygne — Front-end (maquettes 100 % statiques)

React 19 + Vite + Tailwind CSS v4 + composants **shadcn/ui** (en JSX).
Style « verre liquide » titane et bronze doré, mode sombre par défaut, mode clair avec le bouton soleil/lune.

**Tout est écrit en dur** : aucune donnée fictive (`mocks/`), aucune boucle (`.map()`), aucun calcul
(`.filter()`, `.reduce()`), aucune condition sur les données. Chaque page montre un exemple fixe.
C'est à toi de rendre les pages dynamiques.

## Lancer

```bash
npm install
npm run dev
```

Ouvre http://localhost:5173/login et clique sur Apprenant, Formateur ou Admin.

## Organisation

```
src/
  components/
    ui/        composants shadcn (button, card, badge, input, table, progress, avatar…)
    app/       IconInput (champ avec icône), StatCard (une statistique)
    brand/     Logo, ThemeToggle (clair/sombre sans useState), CourseArt (image décorative d'un cours)
    home/      HeroBento (illustration de l'accueil et des pages de connexion)
    layout/    PublicLayout, AuthLayout, LearnerLayout, TeacherLayout, AdminLayout
  lib/         utils.js (cn)
  pages/       public, auth, learner, teacher, admin
```

Les composants restants ne font qu'afficher ce qu'on leur donne en props
(`<Avatar initials="AD" />`, `<CourseArt color="#7AA2FF" />`, `<Progress value={42} />`).

## Ce que tu peux rendre dynamique (pistes d'exercices)

1. **Une carte de cours** est répétée dans `CatalogPage.jsx`, `HomePage.jsx` et `LearnerDashboardPage.jsx` :
   crée un composant `CourseCard` qui reçoit un objet `course` en props, puis affiche une liste avec `.map()`.
2. **Le tableau des utilisateurs** (`AdminUsersPage.jsx`) : un tableau d'objets + `.map()` sur les lignes.
3. **Les leçons d'un module** (`CourseDetailPage.jsx`, `LessonPlayerPage.jsx`) : deux `.map()` imbriqués
   (les modules, puis les leçons de chaque module).
4. **Les conditions** : afficher « Terminé » ou « En cours » selon `enrollment.status`,
   le cadenas seulement si `content_locked` est vrai.
5. **Les pages qui dépendent de l'URL** (`/courses/:id`) : lire l'id avec `useParams()`.
6. **Brancher l'API** : chaque endroit est marqué `// TODO` avec son endpoint.

Repère PHP / Blade : `.map()` dans le JSX joue le rôle de `@foreach`, `{condition && …}` celui de `@if`,
et les props d'un composant ressemblent aux attributs d'un composant Blade (`<x-course-card :course="$course" />`).

## Changer de couleur

Le thème est dans `src/index.css` (variables `--primary`, `--card`, `--border`…).
Deux utilitaires maison : `glass` (surface en verre) et `bronze` (dégradé doré).
