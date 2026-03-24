# Comment fonctionne l'animation — GSAP Spring Demo

> Pour quelqu'un qui connaît Framer Motion et débute en WebGL/Three.js

---

## Les concepts de base de GSAP

### Tween
L'unité atomique de GSAP. C'est une animation d'une propriété d'un élément, d'un point A à un point B.

```js
gsap.to(element, { y: 0, duration: 1.5, ease: 'elastic.out(1, 0.5)' })
```

**Équivalent Framer Motion :**
```jsx
<motion.div animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 100 }} />
```

La différence clé : GSAP est **impératif** (tu appelles une fonction), Framer Motion est **déclaratif** (tu décris un état).

---

### Timeline
Une séquence de tweens coordonnés. On peut les empiler dans le temps, les jouer simultanément, les décaler.

```js
const tl = gsap.timeline({ delay: 0.35 })
tl.to(top,    { y: 0, duration: 1.5 }, 0)  // position 0 dans la timeline
  .to(bottom, { y: 0, duration: 1.5 }, 0)  // aussi à la position 0 → simultané
```

Le `0` en 3ème argument est la **position absolue** dans la timeline (en secondes). Sans lui, les tweens se joueraient en séquence.

---

### gsap.set()
Un tween instantané (duration: 0). Utile pour définir l'état initial sans animation visible.

```js
gsap.set(element, { rotation: -8, y: -220 })
```

---

## Pourquoi la rotation est dans GSAP et pas dans le CSS

C'est le point le plus important de ce projet.

GSAP gère la propriété `transform` comme un **objet interne** avec ses propres composantes : `x`, `y`, `rotation`, `scaleX`... Quand GSAP anime `y`, il génère un `transform` complet à chaque frame.

**Le problème :** si tu mets `transform: rotate(-8deg)` dans le CSS et que GSAP anime `y`, GSAP **écrase** le transform CSS par le sien — et la rotation disparaît.

**La solution :** tout déléguer à GSAP dès le départ :
```js
gsap.set([top, bottom], { rotation: -8 })  // GSAP connaît la rotation
gsap.set(top, { y: -220 })                 // et la combine avec y
// → transform: rotate(-8deg) translateY(-220px) ✓
```

Ensuite, quand on anime `y: 0`, GSAP maintient `rotation: -8` intact.

---

## Le système d'easing

### power3.inOut / expo.in
Des courbes de Bézier classiques. Accélère fort au début ou à la fin. Utilisé pour le **masquage** (exit rapide et propre).

### elastic.out(amplitude, période)
Simule un ressort avec dépassement de cible (overshoot). C'est l'équivalent de `type: 'spring'` en Framer Motion.

- `amplitude` (1.0) → amplitude du dépassement. 1 = valeur cible, 1.2 = dépasse un peu plus
- `période` (0.5) → fréquence des oscillations. Plus petit = plus d'oscillations, ressort plus "nerveux"

```
elastic.out(1, 0.5)   → ressort souple, quelques oscillations
elastic.out(1.2, 0.4) → plus de dépassement, oscillations plus rapides
elastic.out(0.8, 0.6) → dépassement moindre, amorti plus vite
```

**Comparaison Framer Motion :**
```jsx
// Framer Motion (physique réelle)
transition={{ type: 'spring', stiffness: 150, damping: 12 }}

// GSAP (courbe mathématique, pas de vraie physique)
ease: 'elastic.out(1, 0.5)'
```

GSAP n'a pas de moteur physique natif (contrairement à Framer Motion ou Matter.js). `elastic.out` est une approximation mathématique d'un ressort, pas une simulation. Résultat : plus prévisible, plus simple à tuner.

---

## La mécanique de l'animation au scroll

```
onScroll()
  ↓
hide()     → bandes sortent du viewport (power3.inOut, rapide)
  ↓
setTimeout(show, 350ms)  → réinitialisé à chaque scroll event
  ↓
[scroll s'arrête → timeout non réinitialisé → s'exécute]
  ↓
show()     → bandes rentrent avec elastic.out (spring)
```

### Le flag `hiddenRef`
```js
const hiddenRef = useRef(false)
```

Un `useRef` (pas un `useState`) pour éviter les re-renders React. `hiddenRef.current` est lu/écrit en dehors du cycle React, directement dans les callbacks d'événements.

- `hide()` vérifie `if (hiddenRef.current) return` → pas de double-animation inutile
- `show()` vérifie `if (!hiddenRef.current) return` → idem

### `overwrite: true`
```js
gsap.to(top, { y: 0, overwrite: true })
```

Si un tween est déjà en cours sur cet élément, GSAP le **tue immédiatement** avant d'en lancer un nouveau. Sans ça, les animations s'accumulent et se battent.

C'est l'équivalent du `AnimatePresence` ou du `layout` de Framer Motion pour éviter les conflits d'état.

---

## Structure des bandes

Les bandes sont des `div` fixes positionnées hors-viewport horizontalement (`width: 200vw; left: -50vw`) pour qu'elles couvrent les coins de l'écran même avec la rotation.

```
viewport
┌─────────────────┐
│  ╲              │  ← bande top visible depuis -50vw jusqu'à +150vw
│   ╲             │
│                 │
│             ╱   │
│           ╱    │
└─────────────────┘  ← bande bottom, symétrique
```

La hauteur de la bande (120px) combinée à la position `top: -30px` garantit que le coin supérieur-gauche est couvert même avec la rotation.
