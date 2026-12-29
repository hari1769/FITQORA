import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { buildBreadcrumbs, isNavItemActive } from "./navHelpers.ts";

test("isNavItemActive highlights exact home route and nested sub-routes", () => {
  assert.equal(isNavItemActive("/trainee/dashboard", "/trainee/dashboard", "/trainee/dashboard"), true);
  assert.equal(isNavItemActive("/trainee/settings", "/trainee/dashboard", "/trainee/dashboard"), false);
  assert.equal(isNavItemActive("/brand/products/p123", "/brand/products", "/brand/dashboard"), true);
  assert.equal(isNavItemActive("/admin/logins", "/admin/logins", "/admin/dashboard"), true);
  assert.equal(isNavItemActive("/trainee/workouts/strength", "/trainee/workouts", "/trainee/dashboard"), false);
  assert.equal(isNavItemActive("/trainee/workouts/strength", "/trainee/workouts/strength", "/trainee/dashboard"), true);
});

test("buildBreadcrumbs builds role root, matched nav item, and nested segment", () => {
  const traineeNav = [
    { label: "Dashboard", href: "/trainee/dashboard" },
    { label: "Workouts", href: "/trainee/workouts" },
    { label: "Strength", href: "/trainee/workouts/strength" },
    { label: "Settings", href: "/trainee/settings" },
  ];

  assert.deepEqual(
    buildBreadcrumbs({
      pathname: "/trainee/dashboard",
      homeHref: "/trainee/dashboard",
      roleTitle: "Trainee",
      navItems: traineeNav,
    }),
    [{ label: "Trainee", href: "/trainee/dashboard", current: true }]
  );

  assert.deepEqual(
    buildBreadcrumbs({
      pathname: "/trainee/workouts/strength",
      homeHref: "/trainee/dashboard",
      roleTitle: "Trainee",
      navItems: traineeNav,
    }),
    [
      { label: "Trainee", href: "/trainee/dashboard", current: false },
      { label: "Strength", href: "/trainee/workouts/strength", current: true },
    ]
  );

  const brandNav = [
    { label: "Dashboard", href: "/brand/dashboard" },
    { label: "Products", href: "/brand/products" },
  ];
  assert.deepEqual(
    buildBreadcrumbs({
      pathname: "/brand/products/item-42",
      homeHref: "/brand/dashboard",
      roleTitle: "Brand / Seller",
      navItems: brandNav,
    }),
    [
      { label: "Brand / Seller", href: "/brand/dashboard", current: false },
      { label: "Products", href: "/brand/products", current: false },
      { label: "Item 42", href: "/brand/products/item-42", current: true },
    ]
  );
});

test("portalNav defines distinct role menus for trainee, trainer, brand, and admin", () => {
  const src = fs.readFileSync(new URL("./portalNav.ts", import.meta.url), "utf8");
  assert.match(src, /href:\s*"\/trainee\/dashboard"/);
  assert.match(src, /href:\s*"\/trainer\/availability"/);
  assert.match(src, /href:\s*"\/brand\/products"/);
  assert.match(src, /href:\s*"\/admin\/logins"/);
  assert.match(src, /href:\s*"\/admin\/users"/);
});

test("PortalShell wires header logout, aria-current active link, breadcrumbs, and Escape-closable mobile menu", () => {
  const shell = fs.readFileSync(new URL("../layouts/PortalShell.tsx", import.meta.url), "utf8");
  assert.match(shell, /aria-current=\{active \? "page" : undefined\}/);
  assert.match(shell, /aria-label="Breadcrumb"/);
  assert.match(shell, /aria-label="Open navigation"/);
  assert.match(shell, /aria-label="Close navigation"/);
  assert.match(shell, /aria-expanded=\{mobileOpen\}/);
  assert.match(shell, /role="dialog"/);
  assert.match(shell, /e\.key === "Escape"/);
  assert.match(shell, /aria-label="Log out"/);
});
