const AccessControl = require('accesscontrol');

const ac = new AccessControl();

// Define roles and permissions
ac.grant('visitor')
  .readOwn('profile')
  .updateOwn('profile')
  .readAny('promise')
  .readAny('comment')
  .createOwn('comment')
  .updateOwn('comment')
  .deleteOwn('comment')
  .createOwn('vote')
  .readAny('vote')
  .createOwn('subscription')
  .readOwn('subscription')
  .updateOwn('subscription')
  .deleteOwn('subscription')
  .readAny('stats')
  .createOwn('upload')
  .readOwn('upload');

ac.grant('admin')
  .extend('visitor')
  .createAny('promise')
  .updateAny('promise')
  .deleteAny('promise')
  .readAny('user')
  .updateAny('user')
  .deleteAny('user')
  .createAny('comment')
  .updateAny('comment')
  .deleteAny('comment')
  .readAny('notification')
  .createAny('notification')
  .updateAny('notification')
  .deleteAny('notification')
  .readAny('subscription')
  .updateAny('subscription')
  .deleteAny('subscription')
  .readAny('export')
  .createAny('export')
  .updateAny('admin')
  .deleteAny('admin');

module.exports = ac;