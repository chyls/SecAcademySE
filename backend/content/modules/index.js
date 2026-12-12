// Every module that has real, backend-checked content. Add new modules here.
const sqlInjection = require("./sqlInjection");
const xssAttacks = require("./xssAttacks");

const modules = [sqlInjection, xssAttacks];

const findModule = (slug) => modules.find((module) => module.slug === slug) || null;

module.exports = { modules, findModule };
