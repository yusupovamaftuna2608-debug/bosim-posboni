import {
  createInviteCode,
  acceptInviteCode,
  getMyCareLinks,
  getPatientReadingsForCaregiver,
} from './careLinkService.js';

export const inviteCaregiver = async (req, res, next) => {
  try {
    const link = await createInviteCode(req.user.id, req.body.relation);
    res.status(201).json({ success: true, link });
  } catch (err) {
    next(err);
  }
};

export const acceptInvite = async (req, res, next) => {
  try {
    const link = await acceptInviteCode(req.user.id, req.body.inviteCode);
    res.json({ success: true, link });
  } catch (err) {
    next(err);
  }
};

export const listCareLinks = async (req, res, next) => {
  try {
    const data = await getMyCareLinks(req.user.id);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

export const viewPatientReadings = async (req, res, next) => {
  try {
    const readings = await getPatientReadingsForCaregiver(
      req.user.id,
      req.params.patientId,
      req.query
    );
    res.json({ success: true, readings });
  } catch (err) {
    next(err);
  }
};