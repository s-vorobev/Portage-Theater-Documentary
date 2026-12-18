import { getClientIp } from '../../lib/clientIp.js'
import {
  submissionBody,
  submissionListQuery,
  submissionParams,
} from './submissions.schemas.js'
import * as submissionsService from './submissions.service.js'

export async function get(req, res) {
  const { id } = submissionParams.parse(req.params)
  res.json(await submissionsService.get(id))
}

export async function list(req, res) {
  const page = submissionListQuery.parse(req.query)
  res.json(await submissionsService.list(page))
}

export async function create(req, res) {
  const fields = submissionBody.parse(req.body ?? {})
  const id = await submissionsService.create({
    fields,
    files: req.files ?? [],
    ipAddress: getClientIp(req),
  })
  res.status(201).json({ id })
}
