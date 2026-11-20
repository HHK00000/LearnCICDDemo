import categoriesJson from "../../config/categories.json"
import linksJson from "../../config/links.json"
import profileJson from "../../config/profile.json"
import projectsJson from "../../config/projects.json"
import siteJson from "../../config/site.json"
import { parseCategories, parseLinks, parseProfile, parseProjects, parseSiteConfig } from "./config"

export const site = parseSiteConfig(siteJson)
export const profile = parseProfile(profileJson)
export const projects = parseProjects(projectsJson)
export const links = parseLinks(linksJson)
export const categories = parseCategories(categoriesJson)
