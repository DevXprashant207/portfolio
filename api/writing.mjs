import { handleRequest } from '../server/github-site.mjs'

export default function writing(req, res) {
  req.url = '/api/writing'
  return handleRequest(req, res)
}
