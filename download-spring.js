const https = require('https');
const fs = require('fs');
const { execSync } = require('child_process');

const url = 'https://start.spring.io/starter.zip?type=gradle-project&language=java&bootVersion=3.4.1&baseDir=mastery-backend&groupId=com.mastery&artifactId=backend&name=backend&description=Mastery+Backend&packageName=com.mastery.backend&packaging=jar&javaVersion=17&dependencies=web,data-jpa,h2,devtools';
const dest = 'spring-boot.zip';

console.log('Downloading Spring Boot project...');
https.get(url, (response) => {
  const file = fs.createWriteStream(dest);
  response.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('Download complete. Unzipping...');
    try {
      execSync('tar -xf spring-boot.zip');
      console.log('Unzip complete. Project created in mastery-backend');
      fs.unlinkSync(dest); // remove zip
    } catch (e) {
      console.error('Error unzipping:', e);
    }
  });
}).on('error', (err) => {
  console.error('Download error:', err.message);
});
