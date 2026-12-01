/*
  Shopper and admin logins live in the same express-session, but they
  are independent: logging in as one must not log out the other, and
  logging out of one must leave the other alone.
*/

export function clearUserSession(req, done) {
  delete req.session.userId;
  delete req.session.username;
  finish(req, done);
}

export function clearAdminSession(req, done) {
  delete req.session.adminId;
  delete req.session.adminUsername;
  finish(req, done);
}

// If nothing is left in the session, destroy it entirely;
// otherwise just save the remaining login.
function finish(req, done) {
  const stillLoggedIn = req.session.userId || req.session.adminId;

  if (stillLoggedIn) {
    return req.session.save(() => done());
  }

  req.session.destroy(() => done());
}

// Regenerate the session id on login (prevents session fixation)
// but carry over the *other* kind of login if there is one.
export function regenerateKeeping(req, keys, callback) {
  const kept = {};
  for (const key of keys) {
    if (req.session[key] !== undefined) kept[key] = req.session[key];
  }

  req.session.regenerate((err) => {
    if (err) return callback(err);
    Object.assign(req.session, kept);
    callback(null);
  });
}
