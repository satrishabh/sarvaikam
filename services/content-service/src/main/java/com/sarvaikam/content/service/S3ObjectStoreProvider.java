package com.sarvaikam.content.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.regions.Region;

/**
 * STORAGE_BACKEND=s3: the bucket named by S3_BUCKET, in AWS_REGION. Optional S3_ENDPOINT points it at an S3-compatible
 * store instead of AWS, such as Oracle Object Storage: https://<namespace>.compat.objectstorage.<region>.oraclecloud.com.
 */
@Component
class S3ObjectStoreProvider implements ObjectStoreProvider {
    private final String bucket;
    private final String region;
    private final String endpoint;

    S3ObjectStoreProvider(@Value("${S3_BUCKET:}") String bucket,
                          @Value("${AWS_REGION:ap-southeast-2}") String region,
                          @Value("${S3_ENDPOINT:}") String endpoint) {
        this.bucket = bucket;
        this.region = region;
        this.endpoint = endpoint;
    }

    @Override public String name() { return "s3"; }

    @Override public ObjectStore create() { return S3ObjectStore.create(bucket, Region.of(region), endpoint); }
}
