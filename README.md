# CBSE Physics Explainer

Interactive physics for CBSE students in Grades 9–12. Move a slider and watch the physics change.

**[Try it live](https://jaywithay.github.io/cbse-physics-explainer/)**

![Projectile motion page with sliders for angle, speed and height](docs/projectile-motion.png)

## What works now

The first topic is **Projectile Motion** (Grade 11, Motion in a Plane):

- Change the launch angle, speed and height, and see the path update
- Play, pause or scrub through the flight, with live time, distance, height and speed
- Read explanations and equations that use the numbers you picked

This is the pilot. The plan is to cover the rest of the Grade 9–12 syllabus using the same structure.

## Run it

You need Node.js 20.19+ or 22.12+.

```
npm install
npm run dev     # open the address it prints
npm test        # 46 tests for the physics and number formatting
```

## How it's built

- **React and Vite**, with KaTeX for equations
- **Physics kept separate from the page:** each topic has a `physics.js` file of plain functions with their own tests
- **Easy to extend:** a new topic is one folder plus one entry in `src/topics/index.js`

`DESIGN.md` covers the notebook look. `src/topics/TEMPLATE.md` explains how to add a topic.

## Who made it

I'm Jay Ram, a Physics student at Michigan State University. I plan and direct the project and build it with Claude Code.
