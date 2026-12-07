# Private full-stack AWS demo

The React frontend, API gateway, Eureka, attendance, payroll, and MySQL run on one Ubuntu EC2 instance using Docker Compose. The public Amplify site is a separate, fictional-data frontend demo. The EC2 app has no login yet, so its web port binds only to loopback; do not add public HTTP or MySQL ingress.

## Launch checklist

- Confirm the account is on the AWS Free plan and the chosen x86-64 instance, AMI and storage are eligible in the selected region. Use at least 4 GiB RAM and 20 GiB gp3; the 1-2 GiB micro/small options are not a good fit for building and running this stack on one host.
- Restrict SSH to your public IP only and select an existing key pair that you control. No other inbound ports are needed.
- The bootstrap script clones GitHub main on first run. Make sure the tested deployment files are pushed before use.
- Use Ubuntu Server 24.04 LTS. In EC2 Advanced details > User data, use [the bootstrap script](../scripts/bootstrap-ec2-ubuntu.sh). It creates private local database credentials and starts a fresh MySQL instance on the internal Docker network. It never reads your Workbench server.

## Open the private demo

When the instance is running, tunnel with your own EC2 private key:

    ssh -N -L 8088:127.0.0.1:8088 -i /path/to/your-ec2-key ubuntu@EC2_ADDRESS

Then open http://127.0.0.1:8088 in the same computer's browser. Enter only fictional employee data. Anyone who needs a shareable link should use the separate Amplify demo unless authenticated HTTPS access is added to this backend.

To check the instance after bootstrap:

    cd /opt/hrms-repository/hrms_microservice
    sudo docker compose -f compose.aws.yaml ps
    sudo docker compose -f compose.aws.yaml logs --tail=80
    curl -fsS http://127.0.0.1:8088/v1/user/api/

To update after a reviewed push, run git pull --ff-only from /opt/hrms-repository, then run the bootstrap script again. To stop the application, use docker compose -f compose.aws.yaml down without -v. The MySQL volume persists until explicitly deleted or the backing disk is lost.

Check credit usage during the demo. When finished, remove the instance and any unwanted retained storage or addresses. Do not upgrade the AWS account plan just to run this exercise.
