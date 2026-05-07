export async function create({ data, model }) {
  const document = await model.create(data);
  return document;
}
export async function findOne({ filter, model, select }) {
  const document = await model.findOne(filter).select(select);
  return document;
}
export async function findByIdAndDelete({ id, options = {}, model }) {
  const document = await model.findByIdAndDelete(id, options);
  return document;
}
export async function deleteMany({ filter, options = {}, model }) {
  const document = await model.deleteMany(filter, options);
  return document;
}
export async function findOneAndDelete({ filter, options = {}, model }) {
  const document = await model.findOneAndDelete(filter, options);
  return document;
}
export async function countDocuments({ filter, model }) {
  return await model.countDocuments(filter);
}
export async function find({
  filter,
  select,
  model,
  skip = 0,
  limit = 10,
  sort = { createdAt: -1 },
}) {
  const documents = await model
    .find(filter)
    .select(select)
    .sort(sort)
    .skip(skip) 
    .limit(limit);

  return documents;
}
export async function deleteOne({ filter, model, options }) {
  const document = await model.deleteOne(filter, options);
  return document;
}
