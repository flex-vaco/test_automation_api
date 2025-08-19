import Tests from "../dbschemas/Tests.js";

export async function saveGeneratedTestData(data) {
  const {itemId, testData, testCode} = data;

  let test = Tests.findOne().sort({createdAt: -1}).exec();
  if(!test) {
    test = Tests.create({itemId, testData, testCode});
  } else {
    test.testData = testData;
    test.testCode = testCode;
  }
  return await test.save();
}
