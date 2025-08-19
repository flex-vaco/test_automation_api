
export const createProject = (project) => {
  const db = getDatabase();
  const projects = db.collection("projects");
  const result = '';
  try {
    result = projects.insertOne(project);
    console.log('Project added SuccessFully');
  } catch (err) {
    console.error(`Something went wrong trying to insert the new documents: ${err}\n`);
  }
  return result;
}

export const createItem = ({project_id, name, type}) => {
  const db = getDatabase();
  const projects = db.collection("projects");
  const project = '';
  try {    
    projects.findOneAndUpdate({_id: project_id}, {items: [{name, acceptence_criteria: '', test_priority: ''}]})
    console.log('Url/scenario added Success fully');
  } catch (err) {
    console.error(`Something went wrong trying to insert the new documents: ${err}\n`);
  }
  return result;
}

export const updateProject = (project) => {
  const db = getDatabase();
  const findQuery = { _id: project._id }
  db.collection("projects").findOneAndUpdate(findQuery, { $set: { name: project.name } });
}

export const getProjects = () => {
  const db = getDatabase();
  return db.collection("projects").find({});
}

export const insertTestCode = (data) => {
  const db = getDatabase();
  const testCode = db.collection("test_codes");
  let testData = {
    project_id: data.projectId,
    testCode: data.testCode,
    createdDate: new Date()
  }
  try {
    const result = testCode.insertOne(testData);
    console.log(`${result.insertedCount} test Record has been inserted`);
  } catch (e) {
    console.error(`Something went wrong trying to insert the new documents: ${err}\n`);
  }
}






