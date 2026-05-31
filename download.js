import fs from 'fs';
import https from 'https';

const urls = [
  "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzFjYzBiM2IwZGEzODQ3ZGNhMTRlMmVjNWY2NWMzZDNjEgsSBxCIzc6hmhoYAZIBIwoKcHJvamVjdF9pZBIVQhM1MTU1Njg3MTI2OTk3MjE3NjI2&filename=&opi=89354086",
  "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2YyNzYxZmM5Y2M4ODQ5YTI5NDc1NmQ3NWYwY2RlODhlEgsSBxCIzc6hmhoYAZIBIwoKcHJvamVjdF9pZBIVQhM1MTU1Njg3MTI2OTk3MjE3NjI2&filename=&opi=89354086",
  "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2E5MzRkMDI5ZTE2NjQwYmQ4MzYwNzk3Y2MwMTBlMDk3EgsSBxCIzc6hmhoYAZIBIwoKcHJvamVjdF9pZBIVQhM1MTU1Njg3MTI2OTk3MjE3NjI2&filename=&opi=89354086",
  "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2MzMDNlMzEyZTIzMzQ2Nzc5MDExMjQ4ZjQzODVkNzEzEgsSBxCIzc6hmhoYAZIBIwoKcHJvamVjdF9pZBIVQhM1MTU1Njg3MTI2OTk3MjE3NjI2&filename=&opi=89354086"
];

const files = ['Dashboard2.html', 'Weekly2.html', 'Daily2.html', 'Milestones2.html'];

urls.forEach((url, i) => {
  https.get(url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => fs.writeFileSync('C:\\Users\\User\\.gemini\\antigravity\\brain\\4fc1129d-a79a-4141-8fc3-6231b0f6fa1b\\scratch\\stitch_screens\\' + files[i], data));
  });
});
