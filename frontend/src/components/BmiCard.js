import React from 'react';
import { Text } from 'react-native';
import { Card, useStyles } from './UI';
import { calculateBmi } from '../database/repository';
export function BmiCard({height,weight}){
  const styles=useStyles();const bmi=calculateBmi(height,weight);
  return <Card><Text style={styles.sectionTitle}>BMI</Text><Text style={[styles.body,{fontSize:28,fontWeight:'800'}]}>{bmi || '--'}</Text><Text style={[styles.muted,{marginTop:8}]}>{bmi?'For information only. BMI does not affect your meal recommendations and is not a diagnosis.':'Enter height and weight to display BMI (optional).'}</Text></Card>;
}
