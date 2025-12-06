function verifyAge(dateOfBirth) {
  // console.log(typeof(dateOfBirth))

  const dob = new Date(dateOfBirth); // Parse the date string
  const today = new Date(); // Get the current date
  console.log(dob)
  const age = today.getFullYear() - dob.getFullYear(); // Calculate the year difference
  console.log(age)
  const isBirthdayPassed =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());

  return age > 13 || (age === 13 && isBirthdayPassed);
}

module.exports = { verifyAge };
