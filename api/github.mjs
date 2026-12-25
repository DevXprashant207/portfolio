import { handleRequest } from '../server/github-site.mjs'

export default function github(req, res) {
  req.url = '/api/github'
  return handleRequest(req, res)
}
